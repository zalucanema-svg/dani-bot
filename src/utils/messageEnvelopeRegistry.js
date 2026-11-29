/**
 * Registro en memoria de los sobres de mensajes recibidos por grupo.
 *
 * Sirve para CORROBORAR citas (quoted) de pago e impedir el baneo de
 * inocentes por una cita falsificada: contextInfo.participant/quotedMessage es
 * proporcionado por el cliente y puede ser fabricado. Antes de sancionar al autor citado,
 * exigimos que el bot haya recibido realmente aquel mensaje original, del mismo
 * autor, y lo haya leído como pago.
 *
 * Los mensajes que el bot no pudo descifrar NO corroboran la cita: sin lectura
 * del contenido no hay forma de distinguir un pago oculto de un mensaje común
 * perdido por un fallo de sesión, y el coste de equivocarse es banear a un inocente.
 *
 * Todo es volátil a propósito: las citas relevantes ocurren en minutos. Si el
 * bot se reinicia y pierde el historial, el modo de fallo es volverse más conservador
 * (no corrobora -> no banea), nunca menos seguro.
 *
 * @author Dev Gui
 */

const ENVELOPE_TTL_MS = 60 * 60 * 1000;
const MAX_ENTRIES_PER_GROUP = 1000;

const registry = new Map();

const NON_CONTENT_KEYS = new Set([
  "messageContextInfo",
  "senderKeyDistributionMessage",
]);

function hasReadableContent(message) {
  if (!message || typeof message !== "object") {
    return false;
  }

  return Object.keys(message).some((key) => !NON_CONTENT_KEYS.has(key));
}

function pruneGroup(groupMap) {
  const now = Date.now();

  for (const [id, entry] of groupMap) {
    if (now - entry.ts > ENVELOPE_TTL_MS) {
      groupMap.delete(id);
    }
  }

  while (groupMap.size > MAX_ENTRIES_PER_GROUP) {
    const oldestKey = groupMap.keys().next().value;

    if (oldestKey === undefined) {
      break;
    }

    groupMap.delete(oldestKey);
  }
}

/**
 * Registra el sobre de un mensaje de grupo. isPayment lo calcula el
 * llamador (que ya ejecuta la detección de pagos) para evitar un import cíclico.
 */
export function recordMessageEnvelope(webMessage, isPayment) {
  const remoteJid = webMessage?.key?.remoteJid;
  const id = webMessage?.key?.id;
  const participantAlt = webMessage?.key?.participantAlt;
  const participant = webMessage?.key?.participant || participantAlt;

  if (!remoteJid?.endsWith("@g.us") || !id || !participant) {
    return;
  }

  let groupMap = registry.get(remoteJid);

  if (!groupMap) {
    groupMap = new Map();
    registry.set(remoteJid, groupMap);
  }

  const contentState = isPayment
    ? "payment"
    : hasReadableContent(webMessage?.message)
      ? "other"
      : "unreadable";

  groupMap.set(id, {
    participant,
    participantAlt,
    contentState,
    ts: Date.now(),
  });

  pruneGroup(groupMap);
}

/**
 * Decide si una cita de pago es lo bastante fiable para sancionar al autor.
 *
 * Solo corroboramos lo que el bot LEYÓ: el mensaje original debe haber sido recibido,
 * del MISMO autor, y haber sido reconocido como pago.
 *
 * - corroborated: el bot recibió el mensaje original, del MISMO autor, y era
 *   pago. Puede sancionar.
 * - contradicted: el bot recibió el mensaje, pero de OTRO autor, o era un
 *   contenido legible que NO era pago. Es una falsificación. Nunca sancionar.
 * - ninguno de los dos: el bot no vio el mensaje original, o no pudo descifrar
 *   el contenido. Sin lectura confirmada, no sanciona.
 */
export function verifyQuotedAuthor({ groupJid, stanzaId, participant }) {
  if (!stanzaId) {
    return { corroborated: false, contradicted: false };
  }

  const entry = registry.get(groupJid)?.get(stanzaId);

  if (!entry) {
    return { corroborated: false, contradicted: false };
  }

  if (entry.participant !== participant && entry.participantAlt !== participant) {
    return { corroborated: false, contradicted: true };
  }

  if (entry.contentState === "other") {
    return { corroborated: false, contradicted: true };
  }

  return {
    corroborated: entry.contentState === "payment",
    contradicted: false,
  };
}

/**
 * Solo para pruebas: limpia el registro.
 */
export function __clearEnvelopeRegistry() {
  registry.clear();
}
