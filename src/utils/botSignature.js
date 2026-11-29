/**
 * Añade la firma del bot al texto y a los captions
 * de todos los mensajes salientes.
 *
 * @author Dev Gui
 */
import { BOT_SIGNATURE } from "../config.js";

const SIGNATURE_TEXT = BOT_SIGNATURE.trim();

function appendSignature(text) {
  if (typeof text !== "string" || !text.trim()) {
    return text;
  }

  if (text.includes(SIGNATURE_TEXT)) {
    return text;
  }

  return `${text}${BOT_SIGNATURE}`;
}

export function withBotSignature(message) {
  if (!message || typeof message !== "object") {
    return message;
  }

  return {
    ...message,
    ...(typeof message.text === "string" && {
      text: appendSignature(message.text),
    }),
    ...(typeof message.caption === "string" && {
      caption: appendSignature(message.caption),
    }),
  };
}
