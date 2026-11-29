import fs from "node:fs";
import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { uploadToUrl } from "../../services/yosoyyo-api.js";
import { getRandomNumber } from "../../utils/index.js";

export default {
  name: "gerar-link",
  description: "🖼️ Sube una imagen y genera un enlace con YOSOYYO.",
  commands: ["to-link", "up", "upload", "gera-link", "gerar-link"],
  usage: `${PREFIX}gerar-link (menciona la imagen) o ${PREFIX}gerar-link (responde a la imagen)`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    isImage,
    downloadImage,
    sendSuccessReact,
    sendWaitReact,
    sendReply,
    sendErrorReply,
    webMessage,
  }) => {
    if (!isImage) {
      throw new InvalidParameterError(
        "⚠️ ¡Debes mencionar o responder a una imagen!\n\n🖼️ Selecciona una imagen y responde directamente a ella o menciónala para poder generar el enlace.\n🐱👾 Asegúrate de enviar una imagen válida antes de utilizar el comando."
      );
    }

    await sendWaitReact();

    const fileName = getRandomNumber(10_000, 99_999).toString();
    const filePath = await downloadImage(webMessage, fileName);

    try {
      const buffer = fs.readFileSync(filePath);
      const link = await uploadToUrl(buffer, `${fileName}.png`);

      await sendSuccessReact();

      await sendReply(`🔗 ¡Aquí tienes el enlace de tu imagen!\n\n🖼️ La imagen fue subida correctamente con YOSOYYO.\n\n- ${link}\n\n🐱👾 Ya puedes compartir este enlace donde quieras.`);
    } catch (error) {
      await sendErrorReply(error.message);
    } finally {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  },
};
