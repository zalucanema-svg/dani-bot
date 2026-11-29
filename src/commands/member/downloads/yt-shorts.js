import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import {
  getDownloadUrl,
  ytShorts,
} from "../../../services/yosoyyo-api.js";
import { errorLog } from "../../../utils/logger.js";

export default {
  name: "yt-shorts",
  description: "Descarga videos de YouTube Shorts",
  commands: ["yt-shorts", "youtube-shorts", "shorts"],
  usage: `${PREFIX}yt-shorts https://www.youtube.com/shorts/xxxx`,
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
      throw new InvalidParameterError(
        "Debes enviar una URL de YouTube Shorts.",
      );
    }

    await sendWaitReact();

    if (!fullArgs.includes("youtube.com/shorts") && !fullArgs.includes("youtu.be")) {
      throw new WarningError("El link no es de YouTube Shorts!");
    }

    try {
      const data = await ytShorts(fullArgs);
      const url = getDownloadUrl(data);

      if (!url) {
        await sendErrorReply("No se encontró el video!");
        return;
      }

      await sendSuccessReact();

      await sendVideoFromURL(url, `🎬 ${data?.title || "YouTube Short"}`);
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(error.message);
    }
  },
};
