import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import { spotifySearch } from "../../../services/yosoyyo-api.js";
import { errorLog } from "../../../utils/logger.js";

export default {
  name: "spotify-search",
  description: "Busca canciones, álbumes y artistas en Spotify",
  commands: ["spotify-search", "sp-search", "sps"],
  usage: `${PREFIX}spotify-search a thousand years`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ fullArgs, sendSuccessReply, sendErrorReply }) => {
    if (!fullArgs.trim()) {
      throw new InvalidParameterError("Debes indicar qué buscar en Spotify.");
    }

    try {
      const data = await spotifySearch(fullArgs.trim());
      const tracks = Array.isArray(data?.tracks) ? data.tracks : [];
      const results = tracks.length ? tracks : data?.top_results || [];

      if (!Array.isArray(results) || !results.length) {
        throw new WarningError("No se encontraron resultados en Spotify.");
      }

      let text = "";

      for (const track of results.slice(0, 5)) {
        const artists =
          track.artists?.map((artist) => artist.name).join(", ") || "desconocido";

        text += `🎵 *${track.name || "Sin título"}*\n`;
        text += `Artista: ${artists}\n`;
        text += `Álbum: ${track.album?.name || "desconocido"}\n`;
        text += `URL: ${track.url || "indisponible"}\n\n`;
      }

      await sendSuccessReply(`*Spotify* — ${fullArgs}\n\n${text.trim()}`);
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(error.message);
    }
  },
};
