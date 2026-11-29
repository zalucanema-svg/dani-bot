import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { levelCard } from "../../services/yosoyyo-api.js";

export default {
  name: "levelcard",
  description: "Genera una tarjeta de nivel con YOSOYYO.",
  commands: ["levelcard", "tarjeta-nivel", "card-nivel"],
  usage: `${PREFIX}levelcard Usuario / 50 / 7500 / 10000`,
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
    const name = parts[0];
    const level = Number(parts[1] || 1);
    const xp = Number(parts[2] || 0);
    const maxXp = Number(parts[3] || 100);

    if (!name) {
      throw new InvalidParameterError(
        `¡Debes indicar al menos el nombre!\n\nEjemplo: ${PREFIX}levelcard Usuario / 50 / 7500 / 10000`,
      );
    }

    if (
      !Number.isFinite(level) ||
      !Number.isFinite(xp) ||
      !Number.isFinite(maxXp) ||
      maxXp <= 0
    ) {
      throw new InvalidParameterError(
        "Nivel, XP y XP máximo deben ser números válidos (XP máximo mayor que 0).",
      );
    }

    await sendWaitReact();

    try {
      const imageBuffer = await levelCard({ name, level, xp, maxXp });

      await sendSuccessReact();
      await sendImageFromBuffer(imageBuffer, `🎮 *Tarjeta de nivel* — ${name}`);
    } catch (error) {
      await sendErrorReply(error.message);
    }
  },
};
