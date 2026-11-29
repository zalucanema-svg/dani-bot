import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import {
  getDownloadUrl,
  tiktokSearch,
} from "../../../services/yosoyyo-api.js";
import { errorLog } from "../../../utils/logger.js";

export default {
  name: "tik-tok-audio",
  description: "Descargo audios de vídeos de TikTok",
  commands: [
    "tik-tok-audio",
    "tik-tok-mp3",
    "tik-audio",
    "tik-mp3",
    "ttk-audio",
    "ttk-mp3",
  ],
  usage: `${PREFIX}tik-tok-audio https://www.tiktok.com/@topicoquiz/video/7384803418855984389`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    sendAudioFromURL,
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
      const url = getDownloadUrl(result?.download || result, "audio");

      if (!url) {
        await sendErrorReply("¡No se encontró audio para este vídeo!");
        return;
      }

      await sendSuccessReact();

      await sendAudioFromURL(url);
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(error.message);
    }
  },
};
