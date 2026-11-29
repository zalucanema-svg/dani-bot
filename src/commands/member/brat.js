import fs from "node:fs";
import path from "node:path";
import { BOT_EMOJI, BOT_NAME, PREFIX, TEMP_DIR } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { bratImage } from "../../services/yosoyyo-api.js";
import { processStaticSticker } from "../../services/sticker.js";
import { getRandomName } from "../../utils/index.js";

export default {
  name: "brat",
  description: "🖼️ Genera una imagen con estilo brat usando el texto indicado.",
  commands: ["brat"],
  usage: `${PREFIX}brat Ni Judas mintió tanto ☠️`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    sendWaitReact,
    fullArgs,
    sendStickerFromFile,
    sendSuccessReact,
    sendErrorReply,
    webMessage,
    userLid,
  }) => {
    if (!fullArgs.length) {
      throw new InvalidParameterError(
        "⚠️ Debes indicar el texto que quieres convertir en imagen.\n\n📝 Escribe el texto después del comando para generar tu imagen.\n🐱👾 Puedes escribir una frase, mensaje o cualquier texto que quieras transformar.",
      );
    }

    await sendWaitReact();

    let inputPath = null;
    let finalStickerPath = null;

    try {
      const imageBuffer = await bratImage(fullArgs.trim());
      inputPath = path.resolve(TEMP_DIR, getRandomName("png"));
      await fs.promises.writeFile(inputPath, imageBuffer);

      const username =
        webMessage.pushName ||
        webMessage.notifyName ||
        userLid.replace(/@lid/, "");

      const metadata = {
        username,
        botName: `${BOT_EMOJI} ${BOT_NAME}`,
      };

      finalStickerPath = await processStaticSticker(inputPath, metadata);

      await sendSuccessReact();

      await sendStickerFromFile(finalStickerPath);
    } catch (error) {
      await sendErrorReply(error.message);
    } finally {
      if (inputPath && fs.existsSync(inputPath)) {
        fs.unlinkSync(inputPath);
      }

      if (finalStickerPath && fs.existsSync(finalStickerPath)) {
        fs.unlinkSync(finalStickerPath);
      }
    }
  },
};
