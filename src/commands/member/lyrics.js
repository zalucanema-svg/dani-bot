import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import { lyrics } from "../../services/yosoyyo-api.js";

export default {
  name: "lyrics",
  description: "Busca la letra de una canción con YOSOYYO.",
  commands: ["lyrics", "letra", "letras"],
  usage: `${PREFIX}lyrics Bohemian Rhapsody`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ fullArgs, sendWaitReply, sendSuccessReply, sendErrorReply }) => {
    if (!fullArgs.trim()) {
      throw new InvalidParameterError(
        "¡Debes indicar el nombre de una canción!",
      );
    }

    await sendWaitReply("Buscando la letra...");

    try {
      const data = await lyrics(fullArgs.trim());
      const text = data?.lyrics || data?.text;

      if (!text) {
        throw new WarningError("No se encontró la letra de esa canción.");
      }

      await sendSuccessReply(`🎵 *${data?.title || fullArgs.trim()}*\n\n${text}`);
    } catch (error) {
      await sendErrorReply(error.message);
    }
  },
};
