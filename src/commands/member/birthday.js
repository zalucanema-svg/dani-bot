import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { birthdayCard } from "../../services/yosoyyo-api.js";

export default {
  name: "birthday",
  description: "Genera una tarjeta de cumpleaños con YOSOYYO.",
  commands: ["birthday", "cumple", "cumpleanos"],
  usage: `${PREFIX}birthday Juan / 25 / 10 de agosto de 2026 / Feliz cumple / rosa`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    fullArgs,
    sendWaitReact,
    sendSuccessReact,
    sendErrorReply,
    sendImageFromBuffer,
  }) => {
    const parts = fullArgs.split(/\s*\/\s*/).map((part) => part.trim());
    const [name, age, date, message, color] = parts;

    if (!name || !age || !date) {
      throw new InvalidParameterError(
        `¡Faltan datos!\n\nEjemplo: ${PREFIX}birthday Juan / 25 / 10 de agosto de 2026 / Feliz cumple / rosa`,
      );
    }

    await sendWaitReact();

    try {
      const imageBuffer = await birthdayCard({ name, age, date, message, color });

      await sendSuccessReact();
      await sendImageFromBuffer(imageBuffer, `🎂 *Feliz cumpleaños, ${name}!*`);
    } catch (error) {
      await sendErrorReply(error.message);
    }
  },
};
