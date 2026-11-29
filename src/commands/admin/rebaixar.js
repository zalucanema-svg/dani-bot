import { PREFIX } from "../../config.js";
import { isGroup, onlyNumbers } from "../../utils/index.js";
import { errorLog } from "../../utils/logger.js";

export default {
  name: "rebaixar",
  description: "Degrada a un administrador a miembro normal",
  commands: ["rebaixar", "rebaixa", "demote"],
  usage: `${PREFIX}rebaixar @usuario`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    args,
    remoteJid,
    socket,
    sendWarningReply,
    sendSuccessReply,
    sendErrorReply,
  }) => {
    if (!isGroup(remoteJid)) {
      return sendWarningReply("¡Este comando solo puede usarse en grupos!");
    }
    if (!args.length || !args[0]) {
      return sendWarningReply(
        "Por favor, menciona a un administrador para degradar."
      );
    }
    const userId = args[0] ? `${onlyNumbers(args[0])}@lid` : null;
    try {
      await socket.groupParticipantsUpdate(remoteJid, [userId], "demote");
      await sendSuccessReply("¡Usuario degradado correctamente!");
    } catch (error) {
      errorLog(`Error al degradar al administrador: ${error.message}`);
      await sendErrorReply(
        "Ocurrió un error al intentar degradar al usuario. ¡Necesito ser administrador del grupo para degradar a otros administradores!"
      );
    }
  },
};
