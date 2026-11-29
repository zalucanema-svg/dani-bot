import { PREFIX } from "../../config.js";
import { errorLog } from "../../utils/logger.js";

export default {
  name: "fechar",
  description: "Cierra el grupo.",
  commands: [
    "fechar",
    "fecha",
    "fechar-grupo",
    "fecha-grupo",
    "close",
    "close-group",
  ],
  usage: `${PREFIX}fechar`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ socket, remoteJid, sendSuccessReply, sendErrorReply }) => {
    try {
      await socket.groupSettingUpdate(remoteJid, "announcement");
      await sendSuccessReply("¡Grupo cerrado correctamente!");
    } catch (error) {
      await sendErrorReply(
        "¡Para cerrar el grupo, necesito ser administrador de él!"
      );
      errorLog(
        `¡Ocurrió un error al cerrar el grupo! Causa: ${JSON.stringify(
          error,
          null,
          2
        )}`
      );
    }
  },
};
