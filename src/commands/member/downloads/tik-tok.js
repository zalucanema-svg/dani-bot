import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import {
  getDownloadUrl,
  tiktokSearch,
} from "../../../services/yosoyyo-api.js";
import { errorLog } from "../../../utils/logger.js";

export default {
  name: "tik-tok",
  description: "Descargo vídeos de TikTok",
  commands: ["tik-tok", "ttk", "tik"],
  usage: `${PREFIX}tik-tok https://www.tiktok.com/@yrrefutavel/video/7359413022483287301`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    sendVideoFromURL,
    fullArgs,
    sendWaitReact,
    sendSuccessReact,
    sendErrorReply,
  }) => {
    if (!fullArgs.length) {
      throw new InvalidParameterError("¡Debes enviar una URL de TikTok!");
    }

    await sendWaitReact();

    if (!fullArgs.includes("tiktok")) {
      throw new WarningError("¡El enlace no es de TikTok!");
    }

    try {
      const data = await tiktokSearch(fullArgs);
      const results = Array.isArray(data) ? data : [];
      const result =
        results.find((item) => item.videoUrl?.includes(fullArgs)) || results[0];
      const url = getDownloadUrl(result?.download || result, "video");

      if (!url) {
        await sendErrorReply("¡No se encontraron resultados!");
        return;
      }

      await sendSuccessReact();

      const author = result?.authorName || result?.authorHandle;
      const caption = author ? `🎵 TikTok — @${author}` : "🎵 TikTok";

      await sendVideoFromURL(url, caption);
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(error.message);
    }
  },
};
