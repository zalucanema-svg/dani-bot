import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import { ytSearch } from "../../../services/yosoyyo-api.js";

export default {
  name: "yt-search",
  description: "Busca vídeos en YouTube",
  commands: ["yt-search", "youtube-search"],
  usage: `${PREFIX}yt-search MC Hariel`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ fullArgs, sendSuccessReply }) => {
    if (fullArgs.length <= 1) {
      throw new InvalidParameterError(
        "Debes proporcionar una búsqueda para YouTube.",
      );
    }

    const maxLength = 100;

    if (fullArgs.length > maxLength) {
      throw new InvalidParameterError(
        `El tamaño máximo de la búsqueda es de ${maxLength} caracteres.`,
      );
    }

    const data = await ytSearch(fullArgs);
    const results = Array.isArray(data) ? data : [];

    if (!results.length) {
      throw new WarningError(
        "No se pudieron encontrar resultados para la búsqueda.",
      );
    }

    let text = "";

    for (const item of results.slice(0, 5)) {
      text += `Título: *${item.title || "Sin título"}*\n\n`;
      text += `Duración: ${item.duration || "desconocida"}\n\n`;
      text += `Publicado: ${item.publishedAgo || "desconocido"}\n\n`;
      text += `Vistas: ${item.views || 0}\n\n`;
      text += `Canal: ${item.channelName || "desconocido"}\n\n`;
      text += `URL: ${item.videoUrl || "no disponible"}\n\n-----\n\n`;
    }

    text = text.slice(0, -2);

    await sendSuccessReply(`*Búsqueda realizada*

*Término*: ${fullArgs}
      
*Resultados*
${text}`);
  },
};
