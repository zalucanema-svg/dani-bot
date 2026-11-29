import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { deletePaymentMessageWithFallback } from "../../utils/deletePaymentMessage.js";
import { getQuotedPaymentContext } from "../../utils/paymentMessage.js";

export default {
  name: "delete",
  description: "Elimino mensajes",
  commands: ["delete", "d", "apagar", "apaga", "quitar", "cállese"],
  usage: `${PREFIX}delete (menciona un mensaje)`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ deleteMessage, webMessage, remoteJid, socket }) => {
    if (!webMessage?.message?.extendedTextMessage?.contextInfo) {
      throw new InvalidParameterError(
        "¡Debes mencionar un mensaje para eliminarlo!",
      );
    }

    const { stanzaId, participant } =
      webMessage?.message?.extendedTextMessage?.contextInfo;

    if (!stanzaId || !participant) {
      throw new InvalidParameterError(
        "¡Debes mencionar un mensaje para eliminarlo!",
      );
    }

    const quotedPayment = getQuotedPaymentContext(webMessage);

    if (quotedPayment?.stanzaId) {
      await deletePaymentMessageWithFallback({
        socket,
        remoteJid,
        messageKey: {
          remoteJid,
          fromMe: false,
          id: quotedPayment.stanzaId,
          participant: quotedPayment.participant || participant,
        },
      });
    } else {
      await deleteMessage({
        remoteJid,
        fromMe: false,
        id: stanzaId,
        participant,
      });
    }

    await deleteMessage(webMessage.key);
  },
};
