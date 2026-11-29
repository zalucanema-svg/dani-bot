import { delay } from "baileys";
import path from "node:path";
import { ASSETS_DIR, PREFIX } from "../../../config.js";

export default {
  name: "enviar-imagem-de-arquivo",
  description: "Ejemplo de cómo enviar una imagen desde un archivo local",
  commands: ["enviar-imagem-de-arquivo"],
  usage: `${PREFIX}enviar-imagem-de-arquivo`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendImageFromFile, sendReact, userLid }) => {
    await sendReact("🖼️");

    await delay(3000);

    await sendReply("Voy a enviar una imagen desde un archivo local");

    await delay(3000);

    await sendImageFromFile(
      path.join(ASSETS_DIR, "samples", "sample-image.jpg"),
      "Esta es una leyenda opcional para la imagen"
    );

    await delay(3000);

    await sendReply("También puedes enviar imágenes sin leyenda:");

    await delay(3000);

    await sendImageFromFile(
      path.join(ASSETS_DIR, "samples", "sample-image.jpg")
    );

    await delay(3000);

    await sendReply("O usar otras imágenes del proyecto:");

    await delay(3000);

    await sendImageFromFile(
      path.join(ASSETS_DIR, "images", "takeshi-bot.png"),
      "¡Logo de Takeshi Bot!"
    );

    await delay(3000);

    await sendReply("Ahora voy a enviar una imagen de archivo mencionándote:");

    await delay(3000);

    await sendImageFromFile(
      path.join(ASSETS_DIR, "images", "takeshi-bot.png"),
      `¡Logo de Takeshi Bot para ti @${userLid.split("@")[0]}!`,
      [userLid]
    );

    await delay(3000);

    await sendReply(
      "Para enviar imágenes de archivo, usa la función sendImageFromFile(filePath, caption, [mentions], quoted).\n\n" +
        "Esto es útil cuando tienes imágenes almacenadas localmente en el servidor."
    );
  },
};
