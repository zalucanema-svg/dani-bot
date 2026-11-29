import { delay } from "baileys";
import fs from "node:fs";
import path from "node:path";
import { ASSETS_DIR, PREFIX } from "../../../config.js";
import { getBuffer } from "../../../utils/index.js";

export default {
  name: "enviar-video-de-buffer",
  description: "Ejemplo de cómo enviar un vídeo desde un buffer",
  commands: ["enviar-video-de-buffer"],
  usage: `${PREFIX}enviar-video-de-buffer`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendReact, sendVideoFromBuffer, userLid }) => {
    await sendReact("🎥");

    await delay(3000);

    await sendReply(
      "Voy a enviar un vídeo desde un buffer de archivo local"
    );

    await delay(3000);

    const videoBuffer = fs.readFileSync(
      path.join(ASSETS_DIR, "samples", "sample-video.mp4")
    );

    await sendVideoFromBuffer(videoBuffer, "Aquí está el vídeo del buffer local");

    await delay(3000);

    await sendReply("Ahora voy a enviar un vídeo desde un buffer de URL");

    await delay(3000);

    const urlBuffer = await getBuffer(
      "https://api.spiderx.com.br/storage/samples/sample-video.mp4"
    );

    await sendVideoFromBuffer(urlBuffer, "Aquí está el vídeo del buffer de URL");

    await delay(3000);

    await sendReply("También puedes enviar vídeos de buffer sin leyenda");

    await delay(3000);

    await sendVideoFromBuffer(videoBuffer);

    await delay(3000);

    await sendReply(
      "También vídeos de buffer con leyenda, mencionando al usuario:"
    );

    await delay(3000);

    await sendVideoFromBuffer(
      await getBuffer(
        "https://api.spiderx.com.br/storage/samples/sample-video.mp4"
      ),
      `¡Aquí está el vídeo que pediste @${userLid.split("@")[0]}!`,
      [userLid]
    );

    await delay(3000);

    await sendReply(
      "Para enviar vídeos de buffer, usa la función sendVideoFromBuffer(url, caption, [mentions], quoted).\n\n" +
        "Esto es útil cuando tienes vídeos alojados en línea u obtenidos de APIs."
    );
  },
};
