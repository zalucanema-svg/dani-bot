import { delay } from "baileys";
import path from "node:path";
import { ASSETS_DIR, PREFIX } from "../../../config.js";
export default {
  name: "enviar-audio-de-arquivo",
  description: "Ejemplo de cómo enviar un audio mediante un archivo",
  commands: ["enviar-audio-de-arquivo"],
  usage: `${PREFIX}enviar-audio-de-arquivo`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendAudioFromFile, sendReact }) => {
    await sendReact("🔈");

    await delay(3000);

    await sendReply(
      "Voy a enviar un audio desde un archivo, lo enviaré como reproducción de archivo."
    );

    await delay(3000);

    await sendAudioFromFile(
      path.join(ASSETS_DIR, "samples", "sample-audio.mp3")
    );

    await delay(3000);

    await sendReply(
      "Ahora enviaré un audio desde un archivo, pero como si hubiera grabado el audio."
    );

    await delay(3000);

    await sendAudioFromFile(
      path.join(ASSETS_DIR, "samples", "sample-audio.mp3"),
      true
    );

    await delay(3000);

    await sendReply(
      "Ahora enviaré un audio desde un archivo, pero sin citar tu mensaje."
    );

    await delay(3000);

    await sendAudioFromFile(
      path.join(ASSETS_DIR, "samples", "sample-audio.mp3"),
      false,
      false
    );

    await delay(3000);

    await sendReply(
      "Y por fin, enviaré un audio desde un archivo, como si lo hubiera grabado, pero sin citar tu mensaje."
    );

    await delay(3000);

    await sendAudioFromFile(
      path.join(ASSETS_DIR, "samples", "sample-audio.mp3"),
      true,
      false
    );
  },
};
