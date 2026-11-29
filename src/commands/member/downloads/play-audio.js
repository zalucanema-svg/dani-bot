import { PREFIX } from "../../../config.js";
import { InvalidParameterError } from "../../../errors/index.js";
import {
  getDownloadUrl,
  ytSearch,
  youtubeV2,
} from "../../../services/yosoyyo-api.js";
import { errorLog } from "../../../utils/logger.js";

export default {
  name: "play-audio",
  description: "Descargo música",
  commands: ["play-audio", "play", "pa"],
  usage: `${PREFIX}play-audio MC Hariel`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    sendAudioFromURL,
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
        `¡No puedes usar enlaces para descargar música! Usa ${PREFIX}yt-mp3 link`,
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

      const data = await youtubeV2(result.videoUrl, "mp3");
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
*Vistas*: ${result.views || 0}

> ılı.lıllılı.ıllı..ılı.lıllılı.ıllı`,
        );
      }

      await sendAudioFromURL(url);
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(error.message);
    }
  },
};
