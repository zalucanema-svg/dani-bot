/**
 * Desarrollado por: Dev Gui
 * Implementación de los metadatos hecha por: MRX
 *
 * @author Dev Gui
 */
import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { createSticker } from "../../services/sticker.js";

export default {
  name: "sticker",
  description: "Crea stickers de imagen, gif o vídeo (máximo 10 segundos).",
  commands: ["f", "s", "sticker", "fig"],
  usage: `${PREFIX}sticker (menciona o responde a una imagen/gif/vídeo)`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async (paramsHandler) => {
    const { isImage, isVideo, sendWaitReact, sendSuccessReact } = paramsHandler;

    if (!isImage && !isVideo) {
      throw new InvalidParameterError(
        `¡Necesitas mencionar o responder a una imagen/gif/vídeo!`
      );
    }

    await sendWaitReact();
    await createSticker(paramsHandler);
    await sendSuccessReact();
  },
};
