import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";
import { PREFIX, TEMP_DIR } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { getRandomName, removeFileIfExists } from "../../utils/index.js";

const execFileAsync = promisify(execFile);

export default {
  name: "revelar",
  description: "Revela una imagen o vídeo con visualización única",
  commands: ["revelar", "rv", "reveal"],
  usage: `${PREFIX}revelar (menciona la imagen/vídeo) o ${PREFIX}revelar (responde a la imagen/vídeo).`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    isImage,
    isVideo,
    downloadImage,
    downloadVideo,
    webMessage,
    sendSuccessReact,
    sendWaitReact,
    sendImageFromFile,
    sendVideoFromFile,
  }) => {
    if (!isImage && !isVideo) {
      throw new InvalidParameterError(
        "¡Necesitas mencionar una imagen/vídeo o responder a una imagen/vídeo para revelarla!"
      );
    }

    await sendWaitReact();

    const baseName = getRandomName();
    const outputPath = path.resolve(
      TEMP_DIR,
      getRandomName(isImage ? "jpg" : "mp4")
    );

    let inputPath;

    try {
      if (isImage) {
        inputPath = await downloadImage(webMessage, baseName);

        if (!inputPath) {
          throw new Error("No se pudo descargar la imagen.");
        }

        await execFileAsync("ffmpeg", [
          "-y",
          "-i",
          inputPath,
          "-q:v",
          "2",
          outputPath,
        ]);

        await sendImageFromFile(
          outputPath,
          "¡Aquí está tu imagen revelada!"
        );
      } else {
        inputPath = await downloadVideo(webMessage, baseName);

        if (!inputPath) {
          throw new Error("No se pudo descargar el vídeo.");
        }

        await execFileAsync("ffmpeg", [
          "-y",
          "-i",
          inputPath,
          "-c",
          "copy",
          outputPath,
        ]);

        await sendVideoFromFile(outputPath, "¡Aquí está tu vídeo revelado!");
      }

      await sendSuccessReact();
    } finally {
      removeFileIfExists(inputPath);
      removeFileIfExists(outputPath);
    }
  },
};
