/**
 * Desarrollado por: MRX
 * Refactorizado por: Dev Gui
 *
 * @author Dev Gui
 */
import { PREFIX } from "../../../config.js";
import { InvalidParameterError } from "../../../errors/index.js";
import { Ffmpeg } from "../../../services/ffmpeg.js";

export default {
  name: "espelhar",
  description: "Invierto la posición de la imagen que envías",
  commands: ["espelhar", "muda-direcao", "mudar-direcao", "mirror"],
  usage: `${PREFIX}espelhar (menciona la imagen) o ${PREFIX}espelhar (responde a la imagen)`,
  handle: async ({
    isImage,
    downloadImage,
    sendSuccessReact,
    sendWaitReact,
    sendImageFromFile,
    webMessage,
  }) => {
    if (!isImage) {
      throw new InvalidParameterError(
        "Debes mencionar una imagen o responder a una imagen"
      );
    }

    await sendWaitReact();
    const filePath = await downloadImage(webMessage);
    const ffmpeg = new Ffmpeg();

    try {
      const outputPath = await ffmpeg.mirrorImage(filePath);
      await sendSuccessReact();
      await sendImageFromFile(outputPath);
    } catch (error) {
      console.error(error);
      throw new Error("Error al aplicar el efecto de espejo");
    } finally {
      await ffmpeg.cleanup(filePath);
    }
  },
};
