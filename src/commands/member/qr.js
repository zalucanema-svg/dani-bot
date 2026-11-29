import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { qrCode } from "../../services/yosoyyo-api.js";

const ALLOWED_COLORS = [
  "verde",
  "rosa",
  "celeste",
  "amarillo",
  "negro",
  "blanco",
  "fucsia",
  "naranja",
  "rojo",
  "lima",
  "midnight",
  "oro",
];

export default {
  name: "qr",
  description: "Genera un código QR con YOSOYYO.",
  commands: ["qr", "qrcode", "qr-code"],
  usage: `${PREFIX}qr https://ejemplo.com / verde`,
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
    const parts = fullArgs.split(/\s*\/\s*/).filter(Boolean);
    const text = parts[0]?.trim();
    const color = (parts[1]?.trim() || "verde").toLowerCase();

    if (!text) {
      throw new InvalidParameterError(
        `¡Debes indicar el contenido del QR!\n\nEjemplo: ${PREFIX}qr https://ejemplo.com / verde`,
      );
    }

    if (!ALLOWED_COLORS.includes(color)) {
      throw new InvalidParameterError(
        `Color no válido. Usa uno de: ${ALLOWED_COLORS.join(", ")}.`,
      );
    }

    await sendWaitReact();

    try {
      const imageBuffer = await qrCode(text, color);

      await sendSuccessReact();
      await sendImageFromBuffer(imageBuffer, `*QR generado* — ${text}`);
    } catch (error) {
      await sendErrorReply(error.message);
    }
  },
};
