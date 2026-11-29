import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import { youtubeList } from "../../../services/yosoyyo-api.js";

export default {
  name: "yt-list",
  description: "Lista vídeos o playlists de YouTube con YOSOYYO.",
  commands: ["yt-list", "youtube-list", "ytlist"],
  usage: `${PREFIX}yt-list reggaeton playlists`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ fullArgs, sendWaitReply, sendSuccessReply, sendErrorReply }) => {
    if (!fullArgs.trim()) {
      throw new InvalidParameterError(
        "¡Debes indicar una búsqueda o una URL de YouTube!",
      );
    }

    await sendWaitReply("Buscando en YouTube...");

    try {
      const data = await youtubeList(fullArgs.trim());
      const videos = Array.isArray(data?.videos) ? data.videos : [];
      const playlists = Array.isArray(data?.playlists) ? data.playlists : [];

      if (!videos.length && !playlists.length) {
        throw new WarningError("No se encontraron resultados.");
      }

      let text = `📺 *YouTube* — ${fullArgs.trim()}\n\n`;

      for (const video of videos.slice(0, 8)) {
        const url = video.url || `https://www.youtube.com/watch?v=${video.id}`;

        text += `🎬 ${video.title || "Sin título"}\n${url}\n\n`;
      }

      for (const playlist of playlists.slice(0, 5)) {
        const url = playlist.url || `https://www.youtube.com/playlist?list=${playlist.id}`;

        text += `📃 ${playlist.title || "Sin título"}\n${url}\n\n`;
      }

      await sendSuccessReply(text.trim());
    } catch (error) {
      await sendErrorReply(error.message);
    }
  },
};
