/**
 * Acciones de sanción del anti-payment, compartidas entre el handler de mensajes
 * directos (messageHandler) y el de citas (quoted). La orquestación de cerrar el
 * grupo, expulsar al autor, eliminar el mensaje y limpiar el chat, con deduplicación
 * y coalescencia ante ráfagas, vive en paymentDefenseState.js.
 *
 * @author Dev Gui
 */
import { BOT_LID, OWNER_LID } from "../config.js";
import { errorLog } from "./logger.js";
import { verifyQuotedAuthor } from "./messageEnvelopeRegistry.js";
import { defendAgainstPayment } from "./paymentDefenseState.js";
import { getQuotedPaymentContext } from "./paymentMessage.js";

export function applyAntiPaymentRestriction({
  socket,
  remoteJid,
  userLid,
  messageKey,
}) {
  return defendAgainstPayment({ socket, remoteJid, userLid, messageKey });
}

export async function handleQuotedPaymentRestriction({
  socket,
  remoteJid,
  webMessage,
}) {
  const quotedPayment = getQuotedPaymentContext(webMessage);

  if (!quotedPayment?.participant) {
    return false;
  }

  const authorLid = quotedPayment.participant;

  if (authorLid === BOT_LID || authorLid === OWNER_LID) {
    return false;
  }

  const { corroborated, contradicted } = verifyQuotedAuthor({
    groupJid: remoteJid,
    stanzaId: quotedPayment.stanzaId,
    participant: authorLid,
  });

  if (!corroborated) {
    errorLog(
      `[anti-payment] Cita no corroborada por el registro (${
        contradicted ? "falsificación detectada" : "mensaje original no visto"
      }). Autor ${authorLid} preservado.`,
    );
    return false;
  }

  let authorInGroup = false;
  let authorIsAdmin = false;

  try {
    const { participants, owner } = await socket.groupMetadata(remoteJid);

    const authorParticipant = participants.find(
      (participant) => participant.id === authorLid,
    );

    authorInGroup = !!authorParticipant;
    authorIsAdmin =
      authorParticipant?.admin === "admin" ||
      authorParticipant?.admin === "superadmin" ||
      authorLid === owner;
  } catch (error) {
    errorLog(
      `Error al validar al autor de la cita de pago. Detalles: ${error.message}`,
    );
    return false;
  }

  if (!authorInGroup || authorIsAdmin) {
    return false;
  }

  await applyAntiPaymentRestriction({
    socket,
    remoteJid,
    userLid: authorLid,
    messageKey: quotedPayment.stanzaId
      ? {
          remoteJid,
          fromMe: false,
          id: quotedPayment.stanzaId,
          participant: authorLid,
        }
      : undefined,
  });

  return true;
}
