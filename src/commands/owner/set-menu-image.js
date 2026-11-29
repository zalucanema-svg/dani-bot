import fs from "node:fs";
import path from "node:path";
import { ASSETS_DIR, PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { errorLog } from "../../utils/logger.js";

export default {
  name: "set-menu-image",
  description: "🖼️ Cambia la imagen del menú del bot.",
  commands: [
    "set-menu-image",
    "set-image",
    "set-imagem-menu",
    "set-img-menu",
    "set-menu-imagem",
    "set-menu-img",
    "smi",
  ],
  usage: `${PREFIX}set-menu-image (responde a una imagen)`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    isImage,
    isReply,
    downloadImage,
    sendSuccessReply,
    sendErrorReply,
    webMessage,
  }) => {
    if (!isReply || !isImage) {
      throw new InvalidParameterError(
        "⚠️ ¡Debes responder a un mensaje que contenga una imagen!\n\n🖼️ Envía o selecciona una imagen y responde directamente a ella para cambiar la imagen del menú.\n🐱👾 Asegúrate de responder correctamente al mensaje de la imagen."
      );
    }

    try {
      const menuImagePath = path.join(ASSETS_DIR, "images", "takeshi-bot.png");

      let backupPath = "";

      if (fs.existsSync(menuImagePath)) {
        backupPath = path.join(ASSETS_DIR, "images", "takeshi-bot-backup.png");

        fs.copyFileSync(menuImagePath, backupPath);
      }

      const tempPath = await downloadImage(webMessage, "new-menu-image-temp");

      if (fs.existsSync(menuImagePath)) {
        fs.unlinkSync(menuImagePath);
      }

      fs.renameSync(tempPath, menuImagePath);

      await sendSuccessReply(
        "🖼️ ¡Imagen del menú actualizada correctamente!\n\n" +
          "✅ La nueva imagen ya está configurada para el menú del bot.\n" +
          "🐱👾 Ahora el menú del bot usará la imagen que acabas de enviar."
      );
    } catch (error) {
      errorLog(`Error al cambiar la imagen del menú: ${error}`);
      await sendErrorReply(
        "Ocurrió un error al intentar cambiar la imagen del menú. Por favor, inténtalo de nuevo."
      );
    }
  },
};
