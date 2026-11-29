import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { birthdayVideo } from "../../services/yosoyyo-api.js";

export default {
  name: "birthdayvid",
  description: "Genera un vídeo de cumpleaños con YOSOYYO.",
  commands: ["birthdayvid", "cumplevid", "video-cumple"],
  usage: `${PREFIX}birthdayvid Juan / 25 / 10 de agosto de 2026 / Feliz cumple / rosa / https://ejemplo.com/foto.jpg`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    fullArgs,
    sendWaitReact,
    sendSuccessReact,
    sendErrorReply,
    sendVideoFromBuffer,
  }) => {
    const parts = fullArgs.split(/\s*\/\s*/).map((part) => part.trim());
    const [name, age, date, message, color, media] = parts;

    if (!name || !age || !date) {
      throw new InvalidParameterError(
        `¡Faltan datos!\n\nEjemplo: ${PREFIX}birthdayvid Juan / 25 / 10 de agosto de 2026 / Feliz cumple / rosa`,
      );
    }

    if (media && !/^https?:\/\//i.test(media)) {
      throw new InvalidParameterError(
        "La foto/vídeo personalizado debe ser una URL válida (http:// o https://).",
      );
    }

    await sendWaitReact();

    try {
      const videoBuffer = await birthdayVideo({
        name,
        age,
        date,
        message,
        color,
        media,
      });

      await sendSuccessReact();
      await sendVideoFromBuffer(videoBuffer, `🎂 *Feliz cumpleaños, ${name}!*`);
    } catch (error) {
      await sendErrorReply(error.message);
    }
  },
};
