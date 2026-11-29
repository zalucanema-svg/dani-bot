import { delay } from "baileys";
import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import {
  getDownloadUrl,
  instagramDownload,
} from "../../../services/yosoyyo-api.js";
import { errorLog } from "../../../utils/logger.js";

export default {
  name: "instagram",
  description: "Descargo vídeos/reels de Instagram",
  commands: ["instagram", "ig", "inst", "insta"],
  usage: `${PREFIX}instagram https://www.instagram.com/reel/Cx789012345/`,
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
      throw new InvalidParameterError("¡Debes enviar una URL de Instagram!");
    }

    await sendWaitReact();

    if (!fullArgs.includes("instagram.com")) {
      throw new WarningError("¡El enlace no es de Instagram!");
    }

    try {
      const data = await instagramDownload(fullArgs);
      const media = Array.isArray(data?.media) ? data.media.slice(0, 3) : [];

      if (!media.length) {
        await sendErrorReply("¡No se encontraron resultados!");
        return;
      }

      await sendSuccessReact();

      for (const [index, item] of media.entries()) {
        const url = getDownloadUrl(item);

        if (!url) {
          continue;
        }

        const caption = `📸 ${data.title || "Instagram"}${data.username ? ` — @${data.username}` : ""}`;

        if (item.type === "video" || /\.mp4(\?|$)/i.test(url)) {
          await sendVideoFromURL(url, caption);
        } else {
          await sendImageFromURL(url, caption);
        }

        if (index < media.length - 1) {
          await delay(500);
        }
      }
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(error.message);
    }
  },
};
