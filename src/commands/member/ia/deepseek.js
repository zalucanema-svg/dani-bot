import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import { deepseek } from "../../../services/yosoyyo-api.js";

export default {
  name: "deepseek",
  description: "¡Usa la inteligencia artificial DeepSeek de YOSOYYO!",
  commands: ["deepseek", "deep-seek"],
  usage: `${PREFIX}deepseek Crea un resumen corto sobre inteligencia artificial`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendSuccessReply, sendWaitReply, fullArgs }) => {
    if (!fullArgs.trim()) {
      throw new InvalidParameterError(
        "¡Necesitas decirme qué debo responder!",
      );
    }

    await sendWaitReply();

    const data = await deepseek(fullArgs.trim());
    const answer = data?.answer || data?.response || data?.text;

    if (!answer) {
      throw new WarningError("DeepSeek no devolvió una respuesta.");
    }

    await sendSuccessReply(answer);
  },
};
