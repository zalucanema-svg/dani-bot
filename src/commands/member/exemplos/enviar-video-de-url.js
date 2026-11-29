import { delay } from "baileys";
import { PREFIX } from "../../../config.js";

export default {
  name: "enviar-video-de-url",
  description: "Ejemplo de cómo enviar un vídeo desde una URL",
  commands: ["enviar-video-de-url"],
  usage: `${PREFIX}enviar-video-de-url`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendVideoFromURL, sendReact, userLid }) => {
    await sendReact("🎥");

    await delay(3000);

    await sendReply("Voy a enviar un vídeo desde una URL");

    await delay(3000);

    await sendVideoFromURL(
      "https://api.spiderx.com.br/storage/samples/sample-video.mp4"
    );

    await delay(3000);

    await sendReply("Enviar también sin mencionar el mensaje del usuario:");

    await delay(3000);

    await sendVideoFromURL(
      "https://api.spiderx.com.br/storage/samples/sample-video.mp4",
      null,
      false
    );

    await delay(3000);

    await sendReply("También puedes enviar vídeos con leyenda:");

    await delay(3000);

    await sendVideoFromURL(
      "https://api.spiderx.com.br/storage/samples/sample-video.mp4",
      "¡Aquí está el vídeo que pediste!"
    );

    await delay(3000);

    await sendReply("También vídeos con leyenda, mencionando al usuario:");

    await delay(3000);

    await sendVideoFromURL(
      "https://api.spiderx.com.br/storage/samples/sample-video.mp4",
      `¡Aquí está el vídeo que pediste @${userLid.split("@")[0]}!`,
      [userLid]
    );

    await delay(3000);

    await sendReply(
      "Para enviar vídeos de URL, usa la función sendVideoFromURL(url, caption, [mentions], quoted).\n\n" +
        "Esto es útil cuando tienes vídeos alojados en línea u obtenidos de APIs."
    );

    await delay(3000);

    await sendReply(
      "💡 *Consejo:* Asegúrate de que la URL apunte a un archivo de vídeo válido y accesible."
    );
  },
};
