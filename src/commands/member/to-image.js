import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { Ffmpeg } from "../../services/ffmpeg.js";
import { getRandomName, removeFileIfExists } from "../../utils/index.js";

export default {
  name: "toimage",
  description: "Transformo stickers estáticos en imagen",
  commands: ["toimage", "toimg"],
  usage: `${PREFIX}toimage (menciona el sticker) o ${PREFIX}toimage (responde al sticker)`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    isSticker,
    downloadSticker,
    webMessage,
    sendWaitReact,
    sendSuccessReact,
    sendImageFromFile,
  }) => {
    if (!isSticker) {
      throw new InvalidParameterError("¡Necesitas enviar un sticker!");
    }

    await sendWaitReact();

    const ffmpeg = new Ffmpeg();
    let inputPath = null;
    let outputPath = null;

    try {
      inputPath = await downloadSticker(webMessage, getRandomName());
      outputPath = await ffmpeg.convertStickerToImage(inputPath);
      await sendSuccessReact();
      await sendImageFromFile(outputPath);
    } finally {
      removeFileIfExists(inputPath);
      removeFileIfExists(outputPath);
    }
  },
};
