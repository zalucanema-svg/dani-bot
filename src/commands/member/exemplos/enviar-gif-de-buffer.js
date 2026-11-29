import { delay } from "baileys";
import fs from "node:fs";
import path from "node:path";
import { ASSETS_DIR, PREFIX } from "../../../config.js";
import { getBuffer } from "../../../utils/index.js";

export default {
  name: "enviar-gif-de-buffer",
  description: "Ejemplo de cómo enviar gifs desde buffers",
  commands: ["enviar-gif-de-buffer"],
  usage: `${PREFIX}enviar-gif-de-buffer`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendGifFromBuffer, sendReact, userLid }) => {
    await sendReact("💾");

    await delay(3000);

    await sendReply(
      "Voy a enviar gifs desde buffers (archivo local y URL)"
    );

    await delay(3000);

    const fileBuffer = fs.readFileSync(
      path.join(ASSETS_DIR, "samples", "sample-video.mp4")
    );

    await sendGifFromBuffer(fileBuffer);

    await delay(3000);

    await sendReply("Ahora desde un buffer obtenido de una URL:");

    await delay(3000);

    const urlBuffer = await getBuffer(
      "https://api.spiderx.com.br/storage/samples/sample-video.mp4"
    );

    await sendGifFromBuffer(urlBuffer, "¡GIF cargado de URL a buffer!");

    await delay(3000);

    await sendReply("Con mención:");

    await delay(3000);

    await sendGifFromBuffer(
      fileBuffer,
      `@${userLid.split("@")[0]} este gif viene de un buffer!`,
      [userLid]
    );

    await delay(3000);

    await sendReply("Y sin responder encima de tu mensaje:");

    await delay(3000);

    await sendGifFromBuffer(fileBuffer, "GIF de buffer sin respuesta", null, false);

    await delay(3000);

    await sendReply(
      "Para enviar imágenes de archivo, usa la función sendGifFromBuffer(buffer, caption, [mentions], quoted).\n\n" +
        "Esto es útil para gifs generados dinámicamente o convertidos de otros formatos!"
    );

    await delay(3000);

    await sendReply(
      "💾 *Ventajas de los buffers:*\n\n" +
        "• Procesamiento en memoria\n" +
        "• Conversión de formatos\n" +
        "• Manipulación de datos\n" +
        "• Caché temporal\n\n" +
        "💡 *Consejo:* Los buffers son útiles para GIFs generados dinámicamente o convertidos!"
    );
  },
};
