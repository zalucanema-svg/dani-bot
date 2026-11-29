import fs from "node:fs";
import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { ocrImage } from "../../services/yosoyyo-api.js";
import {
  getContent,
  getRandomName,
  removeFileIfExists,
} from "../../utils/index.js";

export default {
  name: "ocr",
  description: "Extrae el texto de una imagen con YOSOYYO.",
  commands: ["ocr", "ler-texto", "leer-texto"],
  usage: `${PREFIX}ocr (menciona la imagen) o ${PREFIX}ocr (responde a la imagen)`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    isImage,
    webMessage,
    downloadImage,
    sendWaitReply,
    sendSuccessReply,
    sendErrorReply,
  }) => {
    if (!isImage) {
      throw new InvalidParameterError(
        "¡Debes mencionar o responder a una imagen!",
      );
    }

    await sendWaitReply("Leyendo el texto de la imagen...");

    let imagePath = null;

    try {
      const mimeType =
        getContent(webMessage, "image")?.mimetype || "image/jpeg";

      imagePath = await downloadImage(webMessage, getRandomName());
      const imageBuffer = await fs.promises.readFile(imagePath);
      const text = await ocrImage(imageBuffer, mimeType);

      if (!text || (typeof text === "string" && !text.trim())) {
        throw new Error("No se detectó texto en la imagen.");
      }

      await sendSuccessReply(`🔍 *Texto detectado*\n\n${text}`);
    } catch (error) {
      await sendErrorReply(error.message);
    } finally {
      removeFileIfExists(imagePath);
    }
  },
};
