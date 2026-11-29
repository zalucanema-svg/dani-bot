/**
 * Estado en memoria de la defensa anti-payment: deduplicación por autor e
 * "incidente" de grupo coalescido.
 *
 * El handler antiguo cerraba y reabría el grupo una vez POR mensaje. Ante una ráfaga
 * (varios pagos casi simultáneos, a veces del mismo autor) eso hacía que el
 * grupo parpadeara, repitiera la limpieza y a veces reabriera el grupo antes de que
 * todos fueran expulsados. Aquí:
 *
 * - cada autor distinto se expulsa UNA vez (un TTL corto evita reprocesar el mismo);
 * - la expulsión y la revocación del mensaje corren en PARALELO;
 * - el grupo se cierra y se limpia UNA vez por incidente (compartido entre autores);
 * - la reapertura está "debounced": ocurre una vez, GROUP_INCIDENT_TTL_MS después de la
 *   última amenaza, en lugar de una reapertura por mensaje.
 *
 * Todo es volátil a propósito, como messageEnvelopeRegistry: el modo de fallo
 * al reiniciar es volverse más conservador, nunca menos seguro.
 *
 * @author Dev Gui
 */
import { sendCleanChat } from "./cleanChat.js";
import { deletePaymentMessageWithFallback } from "./deletePaymentMessage.js";
import { errorLog } from "./logger.js";

const RECENT_PARTICIPANT_TTL_MS = 60 * 1000;
const RECENT_PRUNE_INTERVAL_MS = 30 * 1000;
const DEFAULT_GROUP_INCIDENT_TTL_MS = 8 * 1000;

let groupIncidentTtlMs = DEFAULT_GROUP_INCIDENT_TTL_MS;

const recentlyHandled = new Map(); // `${remoteJid}:${userLid}` -> expiresAt
const inFlight = new Map(); // `${remoteJid}:${userLid}` -> Promise<boolean>
const groupIncidents = new Map(); // remoteJid -> { closePromise, groupClosed, reopenTimer }

let lastPruneAt = 0;

function participantKey(remoteJid, userLid) {
  return `${remoteJid}:${userLid}`;
}

async function runStep(step, errorMessage) {
  try {
    await step();
  } catch (error) {
    errorLog(`${errorMessage} Detalles: ${error.message}`);
  }
}

function pruneRecentlyHandled() {
  const now = Date.now();

  if (now - lastPruneAt < RECENT_PRUNE_INTERVAL_MS) {
    return;
  }

  lastPruneAt = now;

  for (const [key, expiresAt] of recentlyHandled) {
    if (expiresAt <= now) {
      recentlyHandled.delete(key);
    }
  }
}

/**
 * Garantiza UN incidente por grupo: cierra el grupo y limpia el chat una sola vez,
 * compartiendo la misma promesa entre todos los autores de la misma ráfaga.
 */
function ensureGroupIncident(socket, remoteJid) {
  const existing = groupIncidents.get(remoteJid);

  if (existing) {
    return existing;
  }

  const incident = { groupClosed: false, reopenTimer: undefined };

  incident.closePromise = (async () => {
    await runStep(
      () => socket.groupSettingUpdate(remoteJid, "announcement"),
      "Error al cerrar el grupo por el anti-payment.",
    );

    incident.groupClosed = true;

    await sendCleanChat({ socket, remoteJid });
  })();

  groupIncidents.set(remoteJid, incident);

  return incident;
}

/**
 * Reabre el grupo de forma debounced: cada nueva amenaza reinicia el temporizador, de modo que
 * el grupo solo se reabre GROUP_INCIDENT_TTL_MS después del ÚLTIMO mensaje de la ráfaga.
 */
function scheduleGroupReopen(socket, remoteJid) {
  const incident = groupIncidents.get(remoteJid);

  if (!incident) {
    return;
  }

  if (!incident.groupClosed) {
    groupIncidents.delete(remoteJid);
    return;
  }

  if (incident.reopenTimer) {
    clearTimeout(incident.reopenTimer);
  }

  incident.reopenTimer = setTimeout(() => {
    runStep(
      () => socket.groupSettingUpdate(remoteJid, "not_announcement"),
      "Error al abrir el grupo por el anti-payment.",
    ).finally(() => {
      if (groupIncidents.get(remoteJid) === incident) {
        groupIncidents.delete(remoteJid);
      }
    });
  }, groupIncidentTtlMs);

  incident.reopenTimer.unref?.();
}

async function runDefense({ socket, remoteJid, userLid, messageKey }) {
  const incident = ensureGroupIncident(socket, remoteJid);

  let removed = false;

  await Promise.all([
    incident.closePromise,
    socket
      .groupParticipantsUpdate(remoteJid, [userLid], "remove")
      .then(() => {
        removed = true;
      })
      .catch((error) => {
        errorLog(
          `Error al expulsar al miembro por el anti-payment. Detalles: ${error.message}`,
        );
      }),
    messageKey
      ? runStep(
          () =>
            deletePaymentMessageWithFallback({
              socket,
              remoteJid,
              messageKey,
              settleMs: 250,
            }),
          "Error al eliminar el mensaje de pago.",
        )
      : Promise.resolve(),
  ]);

  scheduleGroupReopen(socket, remoteJid);

  if (removed) {
    recentlyHandled.set(
      participantKey(remoteJid, userLid),
      Date.now() + RECENT_PARTICIPANT_TTL_MS,
    );
  }

  return removed;
}

/**
 * Defiende el grupo de un mensaje de pago, deduplicando por autor y
 * coalesciendo el cierre/limpieza/reapertura. La expulsión solo se marca como
 * "reciente" cuando realmente funciona, de modo que una expulsión fallida NO suprime los
 * próximos mensajes del mismo autor.
 *
 * @returns {Promise<boolean>} true si el autor fue (o ya estaba siendo) expulsado.
 */
export function defendAgainstPayment({
  socket,
  remoteJid,
  userLid,
  messageKey,
}) {
  if (!remoteJid || !userLid) {
    return Promise.resolve(false);
  }

  pruneRecentlyHandled();

  const key = participantKey(remoteJid, userLid);
  const expiresAt = recentlyHandled.get(key);

  if (expiresAt && expiresAt > Date.now()) {
    return Promise.resolve(true);
  }

  const existing = inFlight.get(key);

  if (existing) {
    return existing;
  }

  const defense = Promise.resolve().then(() =>
    runDefense({ socket, remoteJid, userLid, messageKey }),
  );

  inFlight.set(key, defense);

  return defense.finally(() => {
    if (inFlight.get(key) === defense) {
      inFlight.delete(key);
    }
  });
}

export function __clearPaymentDefenseState() {
  for (const incident of groupIncidents.values()) {
    if (incident.reopenTimer) {
      clearTimeout(incident.reopenTimer);
    }
  }

  recentlyHandled.clear();
  inFlight.clear();
  groupIncidents.clear();
  lastPruneAt = 0;
  groupIncidentTtlMs = DEFAULT_GROUP_INCIDENT_TTL_MS;
}

export function __setGroupIncidentTtlForTests(ms) {
  groupIncidentTtlMs = ms;
}
