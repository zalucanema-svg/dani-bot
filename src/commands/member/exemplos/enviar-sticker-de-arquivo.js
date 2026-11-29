import { delay } from "baileys";
import path from "node:path";
import { ASSETS_DIR, PREFIX } from "../../../config.js";

export default {
  name: "enviar-sticker-de-arquivo",
  description: "Ejemplo de cómo enviar un sticker desde un archivo local",
  commands: ["enviar-sticker-de-arquivo"],
  usage: `${PREFIX}enviar-sticker-de-arquivo`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendStickerFromFile, sendReact }) => {
    await sendReact("🏷️");

    await delay(3000);

    await sendReply("Voy a enviar un sticker desde un archivo local");

    await delay(3000);

    await sendStickerFromFile(
      path.join(ASSETS_DIR, "samples", "sample-sticker.webp")
    );

    await delay(3000);

    await sendReply("También puedes usar otros stickers del proyecto:");

    await delay(3000);

    await sendStickerFromFile(
      path.join(ASSETS_DIR, "samples", "sample-sticker.webp")
    );

    await delay(3000);

    await sendReply(
      "Para enviar stickers de archivo, usa la función sendStickerFromFile(filePath, quoted).\n\n" +
        "Esto es útil cuando tienes stickers almacenados localmente en el servidor."
    );

    await delay(3000);

    await sendReply(
      "💡 *Consejo:* El formato ideal para stickers es .webp. Otros formatos pueden necesitar conversión."
    );
  },
};
