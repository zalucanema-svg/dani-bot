import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import { tiktokSearch } from "../../../services/yosoyyo-api.js";
import { errorLog } from "../../../utils/logger.js";

export default {
  name: "tik-tok-search",
  description: "Busca videos en TikTok",
  commands: ["tik-tok-search", "tiktok-search", "tt-search"],
  usage: `${PREFIX}tik-tok-search funny`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ fullArgs, sendSuccessReply, sendErrorReply }) => {
    if (!fullArgs.trim()) {
      throw new InvalidParameterError("Debes indicar qué buscar en TikTok.");
    }

    try {
      const data = await tiktokSearch(fullArgs.trim());
      const results = Array.isArray(data) ? data : [];

      if (!results.length) {
        throw new WarningError("No se encontraron resultados en TikTok.");
      }

      let text = "";

      for (const item of results.slice(0, 5)) {
        const author = item.authorHandle || item.authorName || "desconocido";

        text += `🎵 *${item.title || "Sin título"}*\n`;
        text += `Autor: @${author}\n`;
        text += `Video: ${item.videoUrl || "indisponible"}\n`;
        text += `Descarga: ${item.download?.video || item.download?.audio || "indisponible"}\n\n`;
      }

      await sendSuccessReply(`*TikTok* — ${fullArgs}\n\n${text.trim()}`);
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(error.message);
    }
  },
};
