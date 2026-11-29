/**
 * Funciones comunes de uso general
 * del bot. No hay
 * necesidad de modificar
 * este archivo.
 *
 * @author Dev Gui
 */
import { delay, normalizeMessageContent } from "baileys";
import fs from "node:fs";
import { BOT_EMOJI, TIMEOUT_IN_MILLISECONDS_BY_EVENT } from "../config.js";
import { WarningError } from "../errors/index.js";
import {
  ajustAudioByBuffer,
  baileysIs,
  download,
  extractDataFromMessage,
  getContent,
  onlyNumbers,
  removeFileWithTimeout,
} from "./index.js";

export function loadCommonFunctions({
  socket,
  webMessage,
  quotedMessage = webMessage,
}) {
  const {
    args,
    commandName,
    fullArgs,
    fullMessage,
    isReply,
    prefix,
    remoteJid,
    replyLid,
    userLid,
    replyText,
  } = extractDataFromMessage(webMessage);

  if (!remoteJid) {
    return null;
  }

  // Los comandos ejecutados por el propio bot no tienen un mensaje real
  // al que citar o reaccionar.
  const quoteOptions = quotedMessage
    ? { quoted: JSON.parse(JSON.stringify(quotedMessage)) }
    : {};

  const isAudio = baileysIs(webMessage, "audio");
  const isImage = baileysIs(webMessage, "image");
  const isVideo = baileysIs(webMessage, "video");
  const isSticker = baileysIs(webMessage, "sticker");

  const withRetry = async (fn, maxRetries = 3, delayMs = 1000) => {
    let lastError;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;
        console.warn(
          `Intento ${attempt}/${maxRetries} falló:`,
          error.message,
        );

        if (attempt < maxRetries) {
          await delay(delayMs * attempt);
        }
      }
    }

    throw new Error(
      `Fallo tras ${maxRetries} intentos. Último error: ${lastError.message}`,
    );
  };

  const sendTypingState = async (anotherJid = "") => {
    const sendToJid = anotherJid || remoteJid;

    await socket.sendPresenceUpdate("composing", sendToJid);

    await delay(TIMEOUT_IN_MILLISECONDS_BY_EVENT);
  };

  const sendRecordState = async (anotherJid = "") => {
    const sendToJid = anotherJid || remoteJid;

    await socket.sendPresenceUpdate("recording", sendToJid);

    await delay(TIMEOUT_IN_MILLISECONDS_BY_EVENT);
  };

  const VIEW_ONCE_UNAVAILABLE_MESSAGE =
    "WhatsApp ya no entrega el contenido de este mensaje de visualización única a sesiones vinculadas como WhatsApp Web. Ábrelo en el teléfono o pide que lo reenvíe como mensaje normal.";

  const hasUsableMediaKey = (mediaKey) => {
    if (!mediaKey) {
      return false;
    }

    if (typeof mediaKey === "string") {
      return mediaKey.length > 0;
    }

    return typeof mediaKey.length === "number" ? mediaKey.length > 0 : true;
  };

  const resolveDownloadableContent = async (targetWebMessage, context) => {
    const content = getContent(targetWebMessage, context);

    if (!content || content.url || content.directPath) {
      return content;
    }

    // Las copias citadas de multimedia de visualización única pueden llegar sin
    // mediaKey. Sin ella no hay forma de pedir el reenvío ni de descifrar nada.
    if (!hasUsableMediaKey(content.mediaKey)) {
      throw new WarningError(VIEW_ONCE_UNAVAILABLE_MESSAGE);
    }

    const currentContent = normalizeMessageContent(targetWebMessage?.message);
    const contextInfo = currentContent?.extendedTextMessage?.contextInfo;
    const quotedId = contextInfo?.stanzaId;

    const messageKey = quotedId
      ? {
          id: quotedId,
          remoteJid,
          participant:
            contextInfo.participant || targetWebMessage?.key?.participant,
          fromMe: false,
        }
      : targetWebMessage?.key;

    if (!messageKey?.id) {
      throw new WarningError(VIEW_ONCE_UNAVAILABLE_MESSAGE);
    }

    try {
      await socket.updateMediaMessage({
        key: messageKey,
        message: { [`${context}Message`]: content },
      });
    } catch (error) {
      throw new WarningError(
        `No se pudo recuperar el multimedia. ${VIEW_ONCE_UNAVAILABLE_MESSAGE}`
      );
    }

    if (!content.url && !content.directPath) {
      throw new WarningError(VIEW_ONCE_UNAVAILABLE_MESSAGE);
    }

    return content;
  };

  const downloadAudio = async (webMessage, fileName) => {
    return await download(
      webMessage,
      fileName,
      "audio",
      "mpeg",
      resolveDownloadableContent
    );
  };

  const downloadImage = async (webMessage, fileName) => {
    return await download(
      webMessage,
      fileName,
      "image",
      "png",
      resolveDownloadableContent
    );
  };

  const downloadSticker = async (webMessage, fileName) => {
    return await download(
      webMessage,
      fileName,
      "sticker",
      "webp",
      resolveDownloadableContent
    );
  };

  const downloadVideo = async (webMessage, fileName) => {
    return await download(
      webMessage,
      fileName,
      "video",
      "mp4",
      resolveDownloadableContent
    );
  };

  /**
   * Envía un texto al grupo. Por defecto añade el emoji del bot al inicio.
   * Pasa { withBotEmoji: false } para enviar el texto exactamente como se recibe.
   */
  const sendText = async (text, mentions, { withBotEmoji = true } = {}) => {
    await sendTypingState();

    let optionalParams = {};

    if (mentions?.length) {
      optionalParams = { mentions };
    }

    return await socket.sendMessage(remoteJid, {
      text: withBotEmoji ? `${BOT_EMOJI} ${text}` : text,
      ...optionalParams,
    });
  };

  const sendEditedText = async (text, messageToEdit, mentions) => {
    let optionalParams = {};

    if (mentions?.length) {
      optionalParams = { mentions };
    }

    return await socket.sendMessage(remoteJid, {
      text: `${BOT_EMOJI} ${text}`,
      ...optionalParams,
      edit: messageToEdit.key,
    });
  };

  const sendReply = async (text, mentions) => {
    await sendTypingState();

    let optionalParams = {};

    if (mentions?.length) {
      optionalParams = { mentions };
    }

    return await socket.sendMessage(
      remoteJid,
      { text: `${BOT_EMOJI} ${text}`, ...optionalParams },
      quoteOptions,
    );
  };

  const sendEditedReply = async (text, messageToEdit, mentions) => {
    let optionalParams = {};

    if (mentions?.length) {
      optionalParams = { mentions };
    }

    return await socket.sendMessage(
      remoteJid,
      {
        text: `${BOT_EMOJI} ${text}`,
        ...optionalParams,
        edit: messageToEdit.key,
      },
      quoteOptions,
    );
  };

  const sendContact = async (phoneNumber, displayName) => {
    const phoneNumberHidrated = onlyNumbers(phoneNumber);

    const vcard =
      "BEGIN:VCARD\n" +
      "VERSION:3.0\n" +
      `FN:${displayName}\n` +
      `TEL;type=CELL;type=VOICE;waid=${phoneNumberHidrated}:${phoneNumber}\n` +
      "END:VCARD";

    await socket.sendMessage(remoteJid, {
      contacts: {
        displayName,
        contacts: [{ vcard }],
      },
    });
  };

  const sendLocation = async (latitude, longitude) => {
    await socket.sendMessage(remoteJid, {
      location: {
        degreesLatitude: latitude,
        degreesLongitude: longitude,
      },
    });
  };

  const sendReact = async (emoji, msgKey = quotedMessage?.key) => {
    if (!msgKey) {
      return null;
    }

    return await socket.sendMessage(remoteJid, {
      react: {
        text: emoji,
        key: msgKey,
      },
    });
  };

  const sendSuccessReact = async () => {
    return await sendReact("✅");
  };

  const sendWaitReact = async () => {
    return await sendReact("⏳");
  };

  const sendWarningReact = async () => {
    return await sendReact("⚠️");
  };

  const sendErrorReact = async () => {
    return await sendReact("❌");
  };

  const sendSuccessReply = async (text, mentions) => {
    await sendSuccessReact();
    return await sendReply(`✅ ${text}`, mentions);
  };

  const sendWaitReply = async (text, mentions) => {
    await sendWaitReact();
    return await sendReply(
      `⏳ ¡Espera! ${text || "Cargando datos..."}`,
      mentions,
    );
  };

  const sendWarningReply = async (text, mentions) => {
    await sendWarningReact();
    return await sendReply(`⚠️ ¡Atención! ${text}`, mentions);
  };

  const sendErrorReply = async (text, mentions) => {
    await sendErrorReact();
    return await sendReply(`❌ ¡Error! ${text}`, mentions);
  };

  const sendStickerFromFile = async (file, quoted = true) => {
    const quotedObject = quoted ? quoteOptions : {};
    return await socket.sendMessage(
      remoteJid,
      {
        sticker: fs.readFileSync(file),
      },
      {
        ...quotedObject,
      },
    );
  };

  const sendStickerFromURL = async (url, quoted = true) => {
    const quotedObject = quoted ? quoteOptions : {};

    return await socket.sendMessage(
      remoteJid,
      {
        sticker: { url },
      },
      { url, ...quotedObject },
    );
  };

  const sendImageFromFile = async (
    file,
    caption = "",
    mentions = null,
    quoted = true,
  ) => {
    const quotedObject = quoted ? quoteOptions : {};

    let optionalParams = {};

    if (mentions?.length) {
      optionalParams = { mentions };
    }

    return await withRetry(async () => {
      return await socket.sendMessage(
        remoteJid,
        {
          image: fs.readFileSync(file),
          caption: caption ? `${BOT_EMOJI} ${caption}` : "",
          ...optionalParams,
        },
        {
          ...quotedObject,
        },
      );
    });
  };

  const sendImageFromURL = async (
    url,
    caption = "",
    mentions = null,
    quoted = true,
  ) => {
    const quotedObject = quoted ? quoteOptions : {};

    let optionalParams = {};

    if (mentions?.length) {
      optionalParams = { mentions };
    }

    return await withRetry(async () => {
      return await socket.sendMessage(
        remoteJid,
        {
          image: { url },
          caption: caption ? `${BOT_EMOJI} ${caption}` : "",
          ...optionalParams,
        },
        { url, ...quotedObject },
      );
    });
  };

  const sendImageFromBuffer = async (
    buffer,
    caption = "",
    mentions = null,
    quoted = true,
  ) => {
    const quotedObject = quoted ? quoteOptions : {};

    let optionalParams = {};

    if (mentions?.length) {
      optionalParams = { mentions };
    }

    return await withRetry(async () => {
      return await socket.sendMessage(
        remoteJid,
        {
          image: buffer,
          caption: caption ? `${BOT_EMOJI} ${caption}` : "",
          ...optionalParams,
        },
        {
          ...quotedObject,
        },
      );
    });
  };

  const sendVideoFromFile = async (
    file,
    caption = "",
    mentions = null,
    quoted = true,
  ) => {
    const quotedObject = quoted ? quoteOptions : {};

    let optionalParams = {};

    if (mentions?.length) {
      optionalParams = { mentions };
    }

    return await socket.sendMessage(
      remoteJid,
      {
        video: fs.readFileSync(file),
        caption: caption ? `${BOT_EMOJI} ${caption}` : "",
        ...optionalParams,
      },
      {
        ...quotedObject,
      },
    );
  };

  const sendAudioFromFile = async (
    filePath,
    asVoice = false,
    quoted = true,
  ) => {
    const quotedObject = quoted ? quoteOptions : {};

    const audioBuffer = fs.readFileSync(filePath);

    const {
      audioPath,
      audioBuffer: processedBuffer,
      oldAudioPath,
    } = await ajustAudioByBuffer(audioBuffer, asVoice);

    const mimetype = asVoice ? "audio/ogg; codecs=opus" : "audio/mpeg";

    if (asVoice) {
      await sendRecordState();
    }

    removeFileWithTimeout(audioPath);
    removeFileWithTimeout(oldAudioPath);

    return await socket.sendMessage(
      remoteJid,
      {
        audio: processedBuffer,
        mimetype,
        ptt: asVoice,
      },
      {
        ...quotedObject,
      },
    );
  };

  const sendAudioFromBuffer = async (
    buffer,
    asVoice = false,
    quoted = true,
  ) => {
    const quotedObject = quoted ? quoteOptions : {};

    const {
      audioPath,
      audioBuffer: processedBuffer,
      oldAudioPath,
    } = await ajustAudioByBuffer(buffer, asVoice);

    const mimetype = asVoice ? "audio/ogg; codecs=opus" : "audio/mpeg";

    if (asVoice) {
      await sendRecordState();
    }

    removeFileWithTimeout(audioPath);
    removeFileWithTimeout(oldAudioPath);

    return await socket.sendMessage(
      remoteJid,
      {
        audio: processedBuffer,
        mimetype,
        ptt: asVoice,
      },
      {
        ...quotedObject,
      },
    );
  };

  const sendAudioFromURL = async (url, asVoice = false, quoted = true) => {
    const quotedObject = quoted ? quoteOptions : {};

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Fallo al obtener el audio desde la URL: ${response.statusText}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const audioBuffer = Buffer.from(arrayBuffer);

    const {
      audioPath,
      audioBuffer: processedBuffer,
      oldAudioPath,
    } = await ajustAudioByBuffer(audioBuffer, asVoice);

    const mimetype = asVoice ? "audio/ogg; codecs=opus" : "audio/mpeg";

    removeFileWithTimeout(audioPath);
    removeFileWithTimeout(oldAudioPath);

    if (asVoice) {
      await sendRecordState();
    }
    return await socket.sendMessage(
      remoteJid,
      {
        audio: processedBuffer,
        mimetype,
        ptt: asVoice,
      },
      {
        ...quotedObject,
      },
    );
  };

  const sendVideoFromURL = async (
    url,
    caption = "",
    mentions = null,
    quoted = true,
  ) => {
    const quotedObject = quoted ? quoteOptions : {};

    let optionalParams = {};

    if (mentions?.length) {
      optionalParams = { mentions };
    }

    return await socket.sendMessage(
      remoteJid,
      {
        video: { url },
        caption: caption ? `${BOT_EMOJI} ${caption}` : "",
        ...optionalParams,
      },
      { url, ...quotedObject },
    );
  };

  const sendGifFromFile = async (
    file,
    caption = "",
    mentions = null,
    quoted = true,
  ) => {
    const quotedObject = quoted ? quoteOptions : {};
    let optionalParams = {};

    if (mentions?.length) {
      optionalParams = { mentions };
    }

    return await socket.sendMessage(
      remoteJid,
      {
        video: fs.readFileSync(file),
        caption: caption ? `${BOT_EMOJI} ${caption}` : "",
        gifPlayback: true,
        ...optionalParams,
      },
      {
        ...quotedObject,
      },
    );
  };

  const sendGifFromURL = async (
    url,
    caption = "",
    mentions = null,
    quoted = true,
  ) => {
    const quotedObject = quoted ? quoteOptions : {};
    let optionalParams = {};

    if (mentions?.length) {
      optionalParams = { mentions };
    }

    return await socket.sendMessage(
      remoteJid,
      {
        video: { url },
        caption: caption ? `${BOT_EMOJI} ${caption}` : "",
        gifPlayback: true,
        ...optionalParams,
      },
      { url, ...quotedObject },
    );
  };

  const sendGifFromBuffer = async (
    buffer,
    caption = "",
    mentions = null,
    quoted = true,
  ) => {
    const quotedObject = quoted ? quoteOptions : {};
    let optionalParams = {};

    if (mentions?.length) {
      optionalParams = { mentions };
    }

    return await socket.sendMessage(
      remoteJid,
      {
        video: buffer,
        caption: caption ? `${BOT_EMOJI} ${caption}` : "",
        gifPlayback: true,
        ...optionalParams,
      },
      {
        ...quotedObject,
      },
    );
  };

  const sendDocumentFromFile = async (
    file,
    mimetype,
    fileName,
    quoted = true,
  ) => {
    const quotedObject = quoted ? quoteOptions : {};
    return await socket.sendMessage(
      remoteJid,
      {
        document: fs.readFileSync(file),
        mimetype: mimetype || "application/octet-stream",
        fileName: fileName || "documento.pdf",
      },
      {
        ...quotedObject,
      },
    );
  };

  const sendDocumentFromURL = async (
    url,
    mimetype,
    fileName,
    quoted = true,
  ) => {
    const quotedObject = quoted ? quoteOptions : {};
    return await socket.sendMessage(
      remoteJid,
      {
        document: { url },
        mimetype: mimetype || "application/octet-stream",
        fileName: fileName || "documento.pdf",
      },
      { url, ...quotedObject },
    );
  };

  const sendDocumentFromBuffer = async (
    buffer,
    mimetype,
    fileName,
    quoted = true,
  ) => {
    const quotedObject = quoted ? quoteOptions : {};
    return await socket.sendMessage(
      remoteJid,
      {
        document: buffer,
        mimetype: mimetype || "application/octet-stream",
        fileName: fileName || "documento.pdf",
      },
      {
        ...quotedObject,
      },
    );
  };

  const sendVideoFromBuffer = async (
    buffer,
    caption = "",
    mentions = null,
    quoted = true,
  ) => {
    const quotedObject = quoted ? quoteOptions : {};

    let optionalParams = {};

    if (mentions?.length) {
      optionalParams = { mentions };
    }

    return await socket.sendMessage(
      remoteJid,
      {
        video: buffer,
        caption: caption ? `${BOT_EMOJI} ${caption}` : "",
        ...optionalParams,
      },
      {
        ...quotedObject,
      },
    );
  };

  const sendStickerFromBuffer = async (buffer, quoted = true) => {
    const quotedObject = quoted ? quoteOptions : {};
    return await socket.sendMessage(
      remoteJid,
      {
        sticker: buffer,
      },
      {
        ...quotedObject,
      },
    );
  };

  const sendPoll = async (title, options, singleChoice = false) => {
    return await socket.sendMessage(remoteJid, {
      poll: {
        name: `${BOT_EMOJI} ${title}`,
        selectableCount: singleChoice ? 1 : 0,
        toAnnouncementGroup: true,
        values: options.map((option) => option.optionName),
      },
    });
  };

  const isGroup = !!remoteJid?.endsWith("@g.us");
  const isGroupWithLid = !!userLid?.endsWith("@lid");

  const deleteMessage = async (key) => {
    const { id, remoteJid, participant } = key;

    const deleteKey = {
      remoteJid,
      fromMe: false,
      id,
      participant,
    };

    await socket.sendMessage(remoteJid, { delete: deleteKey });
  };

  const getGroupMetadata = async (groupJid = remoteJid) => {
    if (!groupJid.endsWith("@g.us")) {
      return null;
    }

    return await socket.groupMetadata(groupJid);
  };

  const getGroupName = async (groupJid = remoteJid) => {
    if (!groupJid.endsWith("@g.us")) {
      return null;
    }

    const metadata = await getGroupMetadata(groupJid);
    return metadata?.subject || "";
  };

  const getGroupOwner = async (groupJid = remoteJid) => {
    if (!groupJid.endsWith("@g.us")) {
      return null;
    }

    const metadata = await getGroupMetadata(groupJid);
    return metadata?.owner || "";
  };

  const getGroupParticipants = async (groupJid = remoteJid) => {
    if (!groupJid.endsWith("@g.us")) {
      return [];
    }

    const metadata = await getGroupMetadata(groupJid);
    return metadata?.participants || [];
  };

  const getGroupAdmins = async (groupJid = remoteJid) => {
    if (!groupJid.endsWith("@g.us")) {
      return [];
    }

    const participants = await getGroupParticipants(groupJid);
    return participants
      .filter((p) => p.admin === "admin" || p.admin === "superadmin")
      .map((p) => p.id);
  };

  return {
    args,
    commandName,
    fullArgs,
    fullMessage,
    isGroup,
    isGroupWithLid,
    isAudio,
    isImage,
    isReply,
    isSticker,
    isVideo,
    prefix,
    remoteJid,
    replyLid,
    socket,
    userLid,
    replyText,
    webMessage,
    deleteMessage,
    downloadAudio,
    downloadImage,
    downloadSticker,
    downloadVideo,
    getGroupAdmins,
    getGroupMetadata,
    getGroupName,
    getGroupOwner,
    getGroupParticipants,
    sendAudioFromBuffer,
    sendAudioFromFile,
    sendAudioFromURL,
    sendContact,
    sendDocumentFromBuffer,
    sendDocumentFromFile,
    sendDocumentFromURL,
    sendEditedReply,
    sendEditedText,
    sendErrorReact,
    sendErrorReply,
    sendGifFromBuffer,
    sendGifFromFile,
    sendGifFromURL,
    sendImageFromBuffer,
    sendImageFromFile,
    sendImageFromURL,
    sendLocation,
    sendPoll,
    sendReact,
    sendReply,
    sendStickerFromBuffer,
    sendStickerFromFile,
    sendStickerFromURL,
    sendSuccessReact,
    sendSuccessReply,
    sendText,
    sendVideoFromBuffer,
    sendVideoFromFile,
    sendVideoFromURL,
    sendWaitReact,
    sendWaitReply,
    sendWarningReact,
    sendWarningReply,
  };
}
