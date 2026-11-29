import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import {
  getDownloadUrl,
  mediafireDownload,
} from "../../../services/yosoyyo-api.js";
import { errorLog } from "../../../utils/logger.js";

export default {
  name: "mediafire",
  description: "Obtiene el enlace directo de archivos de MediaFire",
  commands: ["mediafire", "mf"],
  usage: `${PREFIX}mediafire https://www.mediafire.com/file/...`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    sendDocumentFromURL,
    fullArgs,
    sendWaitReact,
    sendSuccessReact,
    sendErrorReply,
  }) => {
    if (!fullArgs.length) {
      throw new InvalidParameterError("Debes enviar una URL de MediaFire.");
    }

    await sendWaitReact();

    if (!fullArgs.includes("mediafire.com")) {
      throw new WarningError("El link no es de MediaFire!");
    }

    try {
      const data = await mediafireDownload(fullArgs);
      const url = getDownloadUrl(data);

      if (!url) {
        await sendErrorReply("No se pudo obtener el enlace de descarga.");
        return;
      }

      await sendSuccessReact();

      if (data?.mimeType && data?.fileName) {
        await sendDocumentFromURL(
          url,
          data.mimeType,
          data.fileName,
          false,
        );
        return;
      }

      await sendDocumentFromURL(url, "application/octet-stream", "mediafire", false);
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(error.message);
    }
  },
};
