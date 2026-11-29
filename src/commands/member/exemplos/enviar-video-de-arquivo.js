import { delay } from "baileys";
import path from "node:path";
import { ASSETS_DIR, PREFIX } from "../../../config.js";

export default {
  name: "enviar-video-de-arquivo",
  description: "Ejemplo de cómo enviar un vídeo desde un archivo local",
  commands: ["enviar-video-de-arquivo"],
  usage: `${PREFIX}enviar-video-de-arquivo`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendVideoFromFile, sendReact }) => {
    await sendReact("🎥");

    await delay(3000);

    await sendReply("Voy a enviar un vídeo desde un archivo local");

    await delay(3000);

    await sendVideoFromFile(
      path.join(ASSETS_DIR, "samples", "sample-video.mp4"),
      "Este es un vídeo de ejemplo con leyenda"
    );

    await delay(3000);

    await sendReply("También puedes enviar vídeos sin leyenda:");

    await delay(3000);

    await sendVideoFromFile(
      path.join(ASSETS_DIR, "samples", "sample-video.mp4")
    );

    await delay(3000);

    await sendReply(
      "Para enviar vídeos de archivo, usa la función sendVideoFromFile(filePath, caption, [mentions], quoted).\n\n" +
        "Esto es útil cuando tienes vídeos almacenados localmente en el servidor."
    );

    await delay(3000);

    await sendReply(
      "💡 *Consejo:* Los formatos compatibles incluyen MP4, AVI, MOV, etc. WhatsApp convierte automáticamente si es necesario."
    );
  },
};
