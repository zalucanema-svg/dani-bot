import { PREFIX } from "../../../config.js";
import { InvalidParameterError } from "../../../errors/index.js";
import { toUrl } from "../../../services/yosoyyo-api.js";
import { errorLog } from "../../../utils/logger.js";

export default {
  name: "to-url",
  description: "Sube una URL a hosting permanente usando YOSOYYO",
  commands: ["to-url", "tourl"],
  usage: `${PREFIX}to-url https://ejemplo.com/archivo.png`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ fullArgs, sendSuccessReply, sendErrorReply }) => {
    if (!fullArgs.trim()) {
      throw new InvalidParameterError("Debes enviar una URL.");
    }

    try {
      const data = await toUrl(fullArgs.trim());
      const results = Array.isArray(data?.results) ? data.results : [];

      if (!results.length) {
        await sendErrorReply(
          data?.message || "No se pudo subir el archivo a un hosting.",
        );
        return;
      }

      let text = "🔗 *URLs generadas*\n\n";

      for (const item of results) {
        text += `*${item.host || "Host"}*: ${item.url}\n`;
        text += `Expira: ${item.expires || "desconocido"}\n\n`;
      }

      await sendSuccessReply(text.trim());
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(error.message);
    }
  },
};
