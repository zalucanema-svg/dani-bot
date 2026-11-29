import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import {
  getDownloadUrl,
  spotifyDownload,
} from "../../../services/yosoyyo-api.js";
import { errorLog } from "../../../utils/logger.js";

export default {
  name: "spotify-dl",
  description: "Descarga canciones de Spotify",
  commands: ["spotify-dl", "spotify", "spdl"],
  usage: `${PREFIX}spotify-dl https://open.spotify.com/track/...`,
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
      throw new InvalidParameterError("Debes enviar una URL de Spotify.");
    }

    await sendWaitReact();

    if (!fullArgs.includes("spotify")) {
      throw new WarningError("El link no es de Spotify!");
    }

    try {
      const data = await spotifyDownload(fullArgs);
      const url = getDownloadUrl(data);

      if (!url) {
        await sendErrorReply("No se pudo descargar esta canción.");
        return;
      }

      if (data?.cover) {
        await sendImageFromURL(
          data.cover,
          `🎵 ${data.title || "Spotify"}\n👤 ${data.author || "desconocido"}`,
        );
      }

      await sendSuccessReact();

      await sendAudioFromURL(url);
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(error.message);
    }
  },
};
