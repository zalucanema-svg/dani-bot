import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { translate } from "../../services/yosoyyo-api.js";

const LANG_PATTERN = /^[a-z]{2,5}$/i;

export default {
  name: "translate",
  description: "Traduce texto con YOSOYYO.",
  commands: ["translate", "traduzir", "traducir", "trad"],
  usage: `${PREFIX}translate Hola, ¿cómo estás? / en`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ fullArgs, sendWaitReply, sendSuccessReply, sendErrorReply }) => {
    const parts = fullArgs.split(/\s*\/\s*/);
    const hasLanguage = parts.length > 1;
    const text = (hasLanguage ? parts.slice(0, -1).join(" / ") : parts[0] || "").trim();
    const to = (hasLanguage ? parts[parts.length - 1] : "es").trim().toLowerCase();

    if (!text) {
      throw new InvalidParameterError(
        `¡Debes indicar el texto a traducir!\n\nEjemplo: ${PREFIX}translate Hola, ¿cómo estás? / en`,
      );
    }

    if (!LANG_PATTERN.test(to)) {
      throw new InvalidParameterError(
        "¡Idioma no válido! Usa un código como es, en, pt o fr.",
      );
    }

    await sendWaitReply("Traduciendo...");

    try {
      const data = await translate(text, to);
      const translatedText = data?.translatedText || data?.text;

      if (!translatedText) {
        throw new Error("YOSOYYO no devolvió ninguna traducción.");
      }

      await sendSuccessReply(`🌐 *Traducción* (${data?.from || "auto"} → ${data?.to || to})\n\n${translatedText}`);
    } catch (error) {
      await sendErrorReply(error.message);
    }
  },
};
