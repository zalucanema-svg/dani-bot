import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import { stickerPackDetail } from "../../../services/yosoyyo-api.js";
import { errorLog } from "../../../utils/logger.js";

export default {
  name: "sticker-pack-detail",
  description: "Muestra los stickers de un pack por slug",
  commands: ["stickerpack-detail", "packdetail", "spdetail"],
  usage: `${PREFIX}stickerpack-detail anime-pack`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ fullArgs, sendSuccessReply, sendErrorReply }) => {
    if (!fullArgs.trim()) {
      throw new InvalidParameterError("Debes indicar el slug del pack.");
    }

    try {
      const data = await stickerPackDetail(fullArgs.trim());
      const stickers = Array.isArray(data?.stickers) ? data.stickers : [];

      if (!stickers.length) {
        throw new WarningError("No se encontraron stickers en este pack.");
      }

      let text = `🎨 *${data.title || "Sticker pack"}*\n`;
      text += `Stickers: ${stickers.length}\n\n`;

      for (const sticker of stickers.slice(0, 10)) {
        text += `${sticker.index || "•"}. ${sticker.image}\n`;
      }

      await sendSuccessReply(text.trim());
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(error.message);
    }
  },
};
