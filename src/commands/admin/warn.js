import { BOT_LID, OWNER_LID } from "../../config.js";
import { DangerError, InvalidParameterError } from "../../errors/index.js";
import { onlyNumbers } from "../../utils/index.js";
import { errorLog } from "../../utils/logger.js";
import { addWarn, getWarnLimit } from "../../utils/warnSystem.js";

export default {
  name: "warn",
  description: "Aplica una advertencia a un miembro.",
  commands: ["warn", "advertir", "adverter", "advt"],
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    args,
    isReply,
    replyLid,
    remoteJid,
    userLid,
    sendReply,
    sendErrorReply,
    socket,
  }) => {
    try {
      if (!args.length && !isReply) {
        throw new InvalidParameterError(
          "Menciona a un usuario o responde a un mensaje.",
        );
      }

      if (args.length && !args[0].includes("@")) {
        throw new InvalidParameterError('Usa "@" al mencionar a un usuario.');
      }

      const targetLid = isReply ? replyLid : `${onlyNumbers(args[0])}@lid`;

      if (!targetLid) {
        throw new InvalidParameterError("¡Miembro inválido!");
      }

      if (targetLid === userLid) {
        throw new DangerError("¡No puedes advertirte a ti mismo!");
      }

      if (targetLid === BOT_LID || targetLid === OWNER_LID) {
        throw new DangerError("No es posible advertir a este usuario.");
      }

      const reason = args.slice(1).join(" ") || "Advertencia genérica";
      const newCount = addWarn(remoteJid, targetLid, reason);
      const limit = getWarnLimit(remoteJid);

      await sendReply(
        `⚠️ *@${targetLid.split("@")[0]}* ha sido advertido!\n` +
          `Motivo: _"${reason}"_\n` +
          `Total: ${newCount}/${limit} advertencias`,
        [targetLid],
      );

      if (newCount >= limit) {
        await socket.groupParticipantsUpdate(remoteJid, [targetLid], "remove");

        await sendReply(
          "❌ Límite de advertencias alcanzado. Usuario expulsado.",
        );
      }
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(`Error: ${error.message}`);
    }
  },
};
