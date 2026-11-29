import fs from "node:fs";
import path from "node:path";
import { BOT_EMOJI, BOT_NAME, PREFIX, TEMP_DIR } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { bratVideo } from "../../services/yosoyyo-api.js";
import { processAnimatedGifToSticker } from "../../services/sticker.js";
import { getRandomName } from "../../utils/index.js";

export default {
  name: "bratvid",
  description: "🎬 Genera un sticker animado con estilo brat usando el texto indicado.",
  commands: ["bratvid", "abrat"],
  usage: `${PREFIX}bratvid Ni Judas mintió tanto ☠️`,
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
        "⚠️ Debes indicar el texto que quieres convertir en un sticker animado.\n\n📝 Escribe una frase o mensaje después del comando para generar tu sticker.\n🎬 El bot convertirá el texto en una animación con estilo brat.\n🐱👾 ¡Prueba diferentes frases y crea stickers únicos!",
      );
    }

    await sendWaitReact();

    let inputPath = null;
    let finalStickerPath = null;

    try {
      const videoBuffer = await bratVideo(fullArgs.trim(), "white", "mp4");
      inputPath = path.resolve(TEMP_DIR, getRandomName("mp4"));
      await fs.promises.writeFile(inputPath, videoBuffer);

      const username =
        webMessage.pushName ||
        webMessage.notifyName ||
        userLid.replace(/@lid/, "");

      const metadata = {
        username,
        botName: `${BOT_EMOJI} ${BOT_NAME}`,
      };

      finalStickerPath = await processAnimatedGifToSticker(inputPath, metadata);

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
