/**
 * Los mensajes de pago (requestPayment etc.) a menudo NO salen con un
 * revoke de administrador puro: WhatsApp lo ignora silenciosamente. Por eso el flujo
 * es un arreglo de dos capas, y la prioridad es NUNCA dejar el contenido del
 * pago visible para todos:
 *
 *   1. Sobrescritura: envía un "edit" cuyo ID de stanza colisiona con el ID del
 *      pago, reemplazando el contenido mostrado por "Mensaje de pago
 *      eliminado". Aunque se ignore el revoke, el importe/cobro desaparece de la pantalla.
 *   2. Revoke real: dispara el REVOKE nativo. Si WhatsApp lo acepta, el mensaje se
 *      elimina para todos de una vez.
 *
 * El mensaje auxiliar (dummy) solo existe para anclar el edit y se limpia al final.
 *
 * @author Dev Gui
 */
import { delay } from "baileys";
import { BOT_EMOJI } from "../config.js";
import { errorLog } from "./logger.js";

/**
 * @param {{
 *   socket: import("baileys").WASocket,
 *   remoteJid: string,
 *   messageKey: {
 *     remoteJid?: string,
 *     fromMe?: boolean,
 *     id: string,
 *     participant: string,
 *   },
 *   settleMs?: number,
 * }} params
 */
export async function deletePaymentMessage({
  socket,
  remoteJid,
  messageKey,
  settleMs = 400,
}) {
  const id = messageKey?.id;
  const participant = messageKey?.participant;

  if (!id || !participant) {
    throw new Error(
      "No se pudo identificar el mensaje de pago para eliminar!",
    );
  }

  try {
    const dummyMessage = await socket.sendMessage(remoteJid, {
      text: "​",
    });
    const dummyMessageId = dummyMessage?.key?.id;

    if (!dummyMessageId) {
      throw new Error("Fallo al generar el ID auxiliar para eliminar el pago");
    }

    await socket.sendMessage(
      remoteJid,
      {
        text: `${BOT_EMOJI} Mensaje de pago eliminado!`,
        edit: {
          remoteJid,
          fromMe: true,
          id: dummyMessageId,
        },
      },
      { messageId: id },
    );

    await delay(settleMs);

    await socket.sendMessage(remoteJid, {
      delete: {
        remoteJid,
        id,
        fromMe: false,
        participant,
      },
    });

    await delay(settleMs);

    try {
      await socket.sendMessage(remoteJid, {
        delete: {
          remoteJid,
          id: dummyMessageId,
          fromMe: true,
        },
      });
    } catch {
      try {
        await socket.sendMessage(remoteJid, {
          delete: {
            remoteJid,
            id: dummyMessageId,
            fromMe: false,
            participant: socket.user?.id,
          },
        });
      } catch (cleanupError) {
        errorLog(
          `[payment-delete] Fallo al eliminar el mensaje auxiliar. Detalles: ${
            cleanupError?.message || cleanupError
          }`,
        );
      }
    }
  } catch (error) {
    errorLog(
      `[payment-delete] Error al eliminar el pago. Detalles: ${
        error?.message || error
      }`,
    );
    throw new Error(
      "No se pudo eliminar el mensaje de pago! Inténtalo de nuevo.",
    );
  }
}

/**
 * Intenta el flujo especial de payment y, si falla, recurre al revoke normal de administrador,
 * garantizando al menos el intento de eliminación para todos.
 *
 * @param {{
 *   socket: import("baileys").WASocket,
 *   remoteJid: string,
 *   messageKey: {
 *     remoteJid?: string,
 *     fromMe?: boolean,
 *     id: string,
 *     participant: string,
 *   },
 *   settleMs?: number,
 * }} params
 */
export async function deletePaymentMessageWithFallback({
  socket,
  remoteJid,
  messageKey,
  settleMs = 400,
}) {
  try {
    await deletePaymentMessage({ socket, remoteJid, messageKey, settleMs });
  } catch (error) {
    errorLog(
      `[payment-delete] Recurso al revoke normal. Detalles: ${
        error?.message || error
      }`,
    );

    await socket.sendMessage(remoteJid, {
      delete: {
        remoteJid: messageKey?.remoteJid || remoteJid,
        fromMe: messageKey?.fromMe ?? false,
        id: messageKey?.id,
        participant: messageKey?.participant,
      },
    });
  }
}
