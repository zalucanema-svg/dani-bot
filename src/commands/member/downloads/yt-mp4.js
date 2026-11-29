import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import {
  getDownloadUrl,
  youtubeV2,
} from "../../../services/yosoyyo-api.js";
import { errorLog } from "../../../utils/logger.js";

export default {
  name: "yt-mp4",
  description: "¡Descargo vídeos de YouTube desde un enlace!",
  commands: ["yt-mp4", "youtube-mp4", "yt-video", "youtube-video", "mp4"],
  usage: `${PREFIX}yt-mp4 https://www.youtube.com/watch?v=mW8o_WDL91o`,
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
      throw new InvalidParameterError("¡Debes enviar una URL de YouTube!");
    }

    await sendWaitReact();

    if (!fullArgs.includes("you")) {
      throw new WarningError("¡El enlace no es de YouTube!");
    }

    try {
      const data = await youtubeV2(fullArgs, "mp4");
      const url = getDownloadUrl(data);

      if (!url) {
        await sendErrorReply("¡No se encontraron resultados!");
        return;
      }

      await sendSuccessReact();

      if (data?.thumbnail) {
        await sendImageFromURL(
          data.thumbnail,
          `*Título*: ${data.title || "YouTube"}
          
*Duración*: ${data.duration || "desconocida"}
*Formato*: mp4`,
        );
      }

      await sendVideoFromURL(url);
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(error.message);
    }
  },
};
