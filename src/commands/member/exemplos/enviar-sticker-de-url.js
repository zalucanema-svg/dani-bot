import { delay } from "baileys";
import { PREFIX } from "../../../config.js";

export default {
  name: "enviar-sticker-de-url",
  description: "Ejemplo de cómo enviar un sticker desde una URL",
  commands: ["enviar-sticker-de-url"],
  usage: `${PREFIX}enviar-sticker-de-url`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendStickerFromURL, sendReact }) => {
    await sendReact("🏷️");

    await delay(3000);

    await sendReply("Voy a enviar un sticker desde una URL");

    await delay(3000);

    await sendStickerFromURL(
      "https://api.spiderx.com.br/storage/samples/sample-sticker.webp"
    );

    await delay(3000);

    await sendReply(
      "Para enviar stickers de URL, usa la función sendStickerFromURL(url, quoted).\n\n" +
        "Esto es útil cuando tienes stickers alojados en línea u obtenidos de APIs."
    );

    await delay(3000);

    await sendReply(
      "💡 *Consejo:* Asegúrate de que la URL apunte a un archivo .webp válido para garantizar compatibilidad."
    );
  },
};
