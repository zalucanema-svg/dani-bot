import { delay } from "baileys";
import path from "node:path";
import { ASSETS_DIR, PREFIX } from "../../../config.js";

export default {
  name: "enviar-gif-de-arquivo",
  description: "Ejemplo de cómo enviar gifs desde archivos locales",
  commands: ["enviar-gif-de-arquivo"],
  usage: `${PREFIX}enviar-gif-de-arquivo`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendGifFromFile, sendReact, userLid }) => {
    await sendReact("🎬");

    await delay(3000);

    await sendReply("Voy a enviar gifs desde archivos locales");

    await delay(3000);

    await sendGifFromFile(path.join(ASSETS_DIR, "samples", "sample-video.mp4"));

    await delay(3000);

    await sendReply("Ahora con leyenda:");

    await delay(3000);

    await sendGifFromFile(
      path.join(ASSETS_DIR, "samples", "sample-video.mp4"),
      "¡Este es un gif con leyenda!"
    );

    await delay(3000);

    await sendReply("Ahora mencionándote:");

    await delay(3000);

    await sendGifFromFile(
      path.join(ASSETS_DIR, "samples", "sample-video.mp4"),
      `¡Hola @${userLid.split("@")[0]}! ¡Este gif es para ti!`,
      [userLid]
    );

    await delay(3000);

    await sendReply("Y ahora sin responder encima de tu mensaje:");

    await delay(3000);

    await sendGifFromFile(
      path.join(ASSETS_DIR, "samples", "sample-video.mp4"),
      "Gif sin respuesta/mención en el mensaje",
      null,
      false
    );

    await delay(3000);

    await sendReply(
      "Para enviar imágenes de archivo, usa la función sendGifFromFile(url, caption, [mentions], quoted).\n\n" +
        "Esto es útil cuando tienes gifs almacenados localmente en el servidor."
    );
  },
};
