import { delay } from "baileys";
import fs from "node:fs";
import path from "node:path";
import { ASSETS_DIR, PREFIX } from "../../../config.js";
import { getBuffer } from "../../../utils/index.js";

export default {
  name: "enviar-imagem-de-buffer",
  description: "Ejemplo de cómo enviar una imagen desde un buffer",
  commands: ["enviar-imagem-de-buffer"],
  usage: `${PREFIX}enviar-imagem-de-buffer`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendImageFromBuffer, sendReact, userLid }) => {
    await sendReact("🖼️");

    await delay(3000);

    await sendReply(
      "Voy a enviar una imagen desde un buffer de archivo local"
    );

    await delay(3000);

    const imageBuffer = fs.readFileSync(
      path.join(ASSETS_DIR, "samples", "sample-image.jpg")
    );

    await sendImageFromBuffer(
      imageBuffer,
      "Esta es una imagen de un buffer de archivo local"
    );

    await delay(3000);

    await sendReply("Ahora voy a enviar una imagen desde un buffer de URL");

    await delay(3000);

    const urlBuffer = await getBuffer(
      "https://api.spiderx.com.br/storage/samples/sample-image.jpg"
    );

    await sendImageFromBuffer(
      urlBuffer,
      "Esta es una imagen de un buffer de URL"
    );

    await delay(3000);

    await sendReply("También puedes enviar imágenes de buffer sin leyenda");

    await delay(3000);

    await sendImageFromBuffer(urlBuffer);

    await delay(3000);

    await sendReply("Ahora voy a enviar una imagen de buffer mencionándote:");

    await delay(3000);

    await sendImageFromBuffer(
      urlBuffer,
      `¡Aquí está la imagen @${userLid.split("@")[0]}!`,
      [userLid]
    );

    await delay(3000);

    await sendReply(
      "Para enviar imágenes de buffer, usa la función sendImageFromBuffer(buffer, caption, [mentions], quoted).\n\n" +
        "Esto es útil cuando tienes imágenes procesadas en memoria o necesitas manipular la imagen antes de enviar."
    );
  },
};
