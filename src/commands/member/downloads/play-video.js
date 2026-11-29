import { PREFIX } from "../../../config.js";
import { InvalidParameterError } from "../../../errors/index.js";
import {
  getDownloadUrl,
  ytSearch,
  youtubeV2,
} from "../../../services/yosoyyo-api.js";
import { errorLog } from "../../../utils/logger.js";

export default {
  name: "play-video",
  description: "Descargo vídeos",
  commands: ["play-video", "pv"],
  usage: `${PREFIX}play-video MC Hariel`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    sendVideoFromURL,
    sendImageFromURL,
    fullArgs,
    sendWaitReact,
    sendSuccessReact,
    sendErrorReply,
  }) => {
    if (!fullArgs.length) {
      throw new InvalidParameterError(
        "¡Debes decirme qué quieres buscar!",
      );
    }

    if (fullArgs.includes("http://") || fullArgs.includes("https://")) {
      throw new InvalidParameterError(
        `¡No puedes usar enlaces para descargar vídeos! Usa ${PREFIX}yt-mp4 link`,
      );
    }

    await sendWaitReact();

    try {
      const results = await ytSearch(fullArgs);
      const result = Array.isArray(results) ? results[0] : null;

      if (!result?.videoUrl) {
        await sendErrorReply("¡No se encontraron resultados!");
        return;
      }

      const data = await youtubeV2(result.videoUrl, "mp4");
      const url = getDownloadUrl(data);

      if (!url) {
        await sendErrorReply("¡No se encontraron resultados!");
        return;
      }

      await sendSuccessReact();

      if (result.thumbnailUrl) {
        await sendImageFromURL(
          result.thumbnailUrl,
          `*Título*: ${result.title || "YouTube"}
          
*Canal*: ${result.channelName || "desconocido"}
*Duración*: ${result.duration || "desconocida"}
*Vistas*: ${result.views || 0}`,
        );
      }

      await sendVideoFromURL(url);
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(error.message);
    }
  },
};
