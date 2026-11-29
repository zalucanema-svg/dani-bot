import { PREFIX } from "../../../config.js";
import { InvalidParameterError } from "../../../errors/index.js";
import { textToSpeech } from "../../../services/yosoyyo-api.js";

const MIN_TEXT_LENGTH = 5;
const MAX_TEXT_LENGTH = 2048;
const LANG_PATTERN = /^[a-z]{2,5}$/i;

export default {
  name: "tts",
  description: "Convierte texto en audio hablado (TTS) usando YOSOYYO.",
  commands: ["tts", "falar", "text-to-speech"],
  usage: `${PREFIX}tts Hola, ¿todo bien? / es`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    fullArgs,
    sendWaitReply,
    sendSuccessReact,
    sendErrorReply,
    sendAudioFromBuffer,
  }) => {
    const parts = fullArgs.split(/\s*\/\s*/);
    const hasLanguage = parts.length > 1;
    const text = (hasLanguage ? parts.slice(0, -1).join(" / ") : parts[0] || "").trim();
    const lang = (hasLanguage ? parts[parts.length - 1] : "es").trim().toLowerCase();

    if (!text) {
      throw new InvalidParameterError(
        `¡Debes indicar el texto!\n\nEjemplo: ${PREFIX}tts Hola, ¿todo bien? / es\nIdiomas: es, en, pt, fr...`,
      );
    }

    if (text.length < MIN_TEXT_LENGTH) {
      throw new InvalidParameterError(
        `El texto debe tener como mínimo ${MIN_TEXT_LENGTH} caracteres.`,
      );
    }

    if (text.length > MAX_TEXT_LENGTH) {
      throw new InvalidParameterError(
        `El texto debe tener como máximo ${MAX_TEXT_LENGTH} caracteres.`,
      );
    }

    if (!LANG_PATTERN.test(lang)) {
      throw new InvalidParameterError(
        "¡Idioma inválido! Usa un código como es, en o pt.",
      );
    }

    await sendWaitReply("Generando audio...");

    try {
      const audioBuffer = await textToSpeech(text, lang);

      await sendSuccessReact();
      await sendAudioFromBuffer(audioBuffer, true);
    } catch (error) {
      await sendErrorReply(error.message);
    }
  },
};
