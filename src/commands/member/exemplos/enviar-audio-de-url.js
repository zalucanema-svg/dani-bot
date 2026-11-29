import { delay } from "baileys";
import { PREFIX } from "../../../config.js";

export default {
  name: "enviar-audio-de-url",
  description: "Ejemplo de cómo enviar un audio mediante un enlace/url",
  commands: ["enviar-audio-de-url"],
  usage: `${PREFIX}enviar-audio-de-url`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendAudioFromURL, sendReact }) => {
    await sendReact("🔈");

    await delay(3000);

    await sendReply(
      "Voy a enviar un audio desde un enlace, lo enviaré como reproducción de archivo."
    );

    await delay(3000);

    await sendAudioFromURL(
      "https://api.spiderx.com.br/storage/samples/sample-audio.mp3"
    );

    await delay(3000);

    await sendReply(
      "Ahora enviaré un audio desde un enlace, pero como si hubiera grabado el audio."
    );

    await delay(3000);

    await sendAudioFromURL(
      "https://api.spiderx.com.br/storage/samples/sample-audio.mp3",
      true
    );

    await delay(3000);

    await sendReply(
      "Ahora enviaré un audio desde un enlace, pero sin citar tu mensaje."
    );

    await delay(3000);

    await sendAudioFromURL(
      "https://api.spiderx.com.br/storage/samples/sample-audio.mp3",
      false,
      false
    );

    await delay(3000);

    await sendReply(
      "Y por fin, enviaré un audio desde un enlace, como si lo hubiera grabado, pero sin citar tu mensaje."
    );

    await delay(3000);

    await sendAudioFromURL(
      "https://api.spiderx.com.br/storage/samples/sample-audio.mp3",
      true,
      false
    );
  },
};
