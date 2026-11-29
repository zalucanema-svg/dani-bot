import { delay } from "baileys";
import { PREFIX } from "../../../config.js";

export default {
  name: "enviar-gif-de-url",
  description: "Ejemplo de cómo enviar gifs desde URLs externas",
  commands: ["enviar-gif-de-url"],
  usage: `${PREFIX}enviar-gif-de-url`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendGifFromURL, sendReact, userLid }) => {
    await sendReact("🌐");

    await delay(3000);

    await sendReply("Voy a enviar gifs desde URLs externas");

    await delay(3000);

    await sendGifFromURL(
      "https://api.spiderx.com.br/storage/samples/sample-video.mp4"
    );

    await delay(3000);

    await sendReply("Ahora con leyenda:");

    await delay(3000);

    await sendGifFromURL(
      "https://api.spiderx.com.br/storage/samples/sample-video.mp4",
      "¡GIF cargado desde una URL externa!"
    );

    await delay(3000);

    await sendReply("Con mención:");

    await delay(3000);

    await sendGifFromURL(
      "https://api.spiderx.com.br/storage/samples/sample-video.mp4",
      `@${userLid.split("@")[0]} ¡mira qué genial este gif!`,
      [userLid]
    );

    await delay(3000);

    await sendReply("Y sin responder encima de tu mensaje:");

    await delay(3000);

    await sendGifFromURL(
      "https://api.spiderx.com.br/storage/samples/sample-video.mp4",
      "GIF sin respuesta",
      undefined,
      false
    );

    await delay(3000);

    await sendReply(
      "Para enviar imágenes de archivo, usa la función sendGifFromURL(url, caption, [mentions], quoted).\n\n" +
        "Esto es útil cuando tienes imágenes alojadas en línea u obtenidas de APIs."
    );

    await delay(3000);

    await sendReply(
      "🌐 *URLs útiles para GIFs:*\n\n" +
        "• Giphy: giphy.com\n" +
        "• Tenor: tenor.com\n" +
        "• APIs de GIFs en línea\n\n" +
        "💡 *Consejo:* ¡Asegúrate de que la URL apunte directamente al archivo de vídeo!"
    );
  },
};
