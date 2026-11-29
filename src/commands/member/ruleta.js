import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { rouletteVideo } from "../../services/yosoyyo-api.js";

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 100;

export default {
  name: "ruleta",
  description: "Genera una ruleta aleatoria en vídeo con YOSOYYO.",
  commands: ["ruleta", "roulette", "sortear"],
  usage: `${PREFIX}ruleta Rojo / Azul / Verde / Amarillo`,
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
    const options = fullArgs
      .split(/\s*(?:\/|,|\|)\s*/)
      .map((option) => option.trim())
      .filter(Boolean);

    if (options.length < MIN_OPTIONS || options.length > MAX_OPTIONS) {
      throw new InvalidParameterError(
        `Debes indicar entre ${MIN_OPTIONS} y ${MAX_OPTIONS} opciones separadas por /.\n\nEjemplo: ${PREFIX}ruleta Rojo / Azul / Verde`,
      );
    }

    if (options.some((option) => !/^[\p{L}\p{N}\s]+$/u.test(option))) {
      throw new InvalidParameterError(
        "Las opciones solo pueden contener letras, números y espacios.",
      );
    }

    await sendWaitReact();

    try {
      const videoBuffer = await rouletteVideo(options.join(","));

      await sendSuccessReact();
      await sendVideoFromBuffer(videoBuffer, "🎲 *Ruleta generada*");
    } catch (error) {
      await sendErrorReply(error.message);
    }
  },
};
