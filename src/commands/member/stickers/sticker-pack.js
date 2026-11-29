import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import { stickerPackSearch } from "../../../services/yosoyyo-api.js";
import { errorLog } from "../../../utils/logger.js";

export default {
  name: "sticker-pack",
  description: "Busca packs de stickers",
  commands: ["stickerpack", "packstickers", "spack"],
  usage: `${PREFIX}stickerpack anime`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ fullArgs, sendSuccessReply, sendErrorReply }) => {
    if (!fullArgs.trim()) {
      throw new InvalidParameterError("Debes indicar qué pack buscar.");
    }

    try {
      const data = await stickerPackSearch(fullArgs.trim(), 1);
      const packs = Array.isArray(data?.data) ? data.data : [];

      if (!packs.length) {
        throw new WarningError("No se encontraron sticker packs.");
      }

      let text = `🎨 *Sticker packs* — ${fullArgs}\n\n`;

      for (const pack of packs.slice(0, 8)) {
        text += `*${pack.name || "Sin nombre"}*\n`;
        text += `Slug: \`${pack.slug || "indisponible"}\`\n`;
        text += `URL: ${pack.url || "indisponible"}\n\n`;
      }

      if (data?.total) {
        text += `Total: ${data.total}`;
      }

      await sendSuccessReply(text.trim());
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(error.message);
    }
  },
};
