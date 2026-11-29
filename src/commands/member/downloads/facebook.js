import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import {
  facebookDownload,
  getDownloadUrl,
} from "../../../services/yosoyyo-api.js";
import { errorLog } from "../../../utils/logger.js";

export default {
  name: "facebook",
  description: "Descargo vídeos de Facebook",
  commands: ["facebook", "face", "fb"],
  usage: `${PREFIX}facebook https://www.facebook.com/reel/123456789012345`,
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
        "¡Debes enviar una URL de Facebook!",
      );
    }

    await sendWaitReact();

    if (!fullArgs.includes("facebook.com") && !fullArgs.includes("fb.watch")) {
      throw new WarningError("¡El enlace no es de Facebook!");
    }

    try {
      const data = await facebookDownload(fullArgs);
      const url = getDownloadUrl(data, "HD") || getDownloadUrl(data, "SD");

      if (!url) {
        await sendErrorReply("¡No se encontraron resultados!");
        return;
      }

      await sendSuccessReact();

      await sendVideoFromURL(url);
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(error.message);
    }
  },
};
