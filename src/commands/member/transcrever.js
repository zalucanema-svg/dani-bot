import fs from "node:fs";
import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import { audioTranscribe, uploadToUrl } from "../../services/yosoyyo-api.js";
import {
  getContent,
  getExtensionFromMimeType,
  getRandomName,
  removeFileIfExists,
} from "../../utils/index.js";

const MAX_AUDIO_DURATION_IN_SECONDS = 5 * 60;
const MAX_AUDIO_SIZE_IN_BYTES = 25 * 1024 * 1024;

export default {
  name: "transcrever",
  description: "Transcribe audios con YOSOYYO.",
  commands: ["transcrever", "transcribe"],
  usage: `${PREFIX}transcrever (envía o responde a un audio)`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    isAudio,
    webMessage,
    downloadAudio,
    sendWaitReply,
    sendSuccessReply,
    sendErrorReply,
  }) => {
    if (!isAudio) {
      throw new InvalidParameterError(
        "Envía este comando con un audio o responde a un audio.",
      );
    }

    const audioMessage = getContent(webMessage, "audio");
    const duration = Number(audioMessage?.seconds || 0);
    const fileSize = Number(audioMessage?.fileLength || 0);

    if (duration > MAX_AUDIO_DURATION_IN_SECONDS) {
      throw new InvalidParameterError(
        "El audio debe tener como máximo 5 minutos de duración.",
      );
    }

    if (fileSize > MAX_AUDIO_SIZE_IN_BYTES) {
      throw new InvalidParameterError(
        "El audio debe tener como máximo 25 MB.",
      );
    }

    await sendWaitReply("Transcribiendo audio con YOSOYYO...");

    let audioPath = null;

    try {
      const mimeType = audioMessage?.mimetype || "audio/ogg";
      const fileName = `audio.${getExtensionFromMimeType(mimeType, "ogg")}`;

      audioPath = await downloadAudio(webMessage, getRandomName());
      const audioBuffer = await fs.promises.readFile(audioPath);

      const audioUrl = await uploadToUrl(audioBuffer, fileName);
      const data = await audioTranscribe(audioUrl);
      const transcription = data?.text || data?.transcription;

      if (!transcription) {
        throw new WarningError("No se pudo transcribir el audio.");
      }

      await sendSuccessReply(`*Transcripción*\n\n${transcription}`);
    } catch (error) {
      await sendErrorReply(error.message);
    } finally {
      removeFileIfExists(audioPath);
    }
  },
};
