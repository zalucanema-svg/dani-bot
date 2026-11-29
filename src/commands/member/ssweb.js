import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { getDownloadUrl, screenshot } from "../../services/yosoyyo-api.js";

export default {
  name: "ssweb",
  description: "Toma una captura de una web con YOSOYYO.",
  commands: ["ssweb", "screenshot", "capture", "captura"],
  usage: `${PREFIX}ssweb https://ejemplo.com`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    fullArgs,
    sendWaitReact,
    sendSuccessReact,
    sendErrorReply,
    sendImageFromURL,
  }) => {
    if (!/^https?:\/\//i.test(fullArgs.trim())) {
      throw new InvalidParameterError(
        `¡Debes indicar una URL válida!\n\nEjemplo: ${PREFIX}ssweb https://ejemplo.com`,
      );
    }

    await sendWaitReact();

    try {
      const data = await screenshot(fullArgs.trim());
      const imageUrl = data?.iurl || getDownloadUrl(data);

      if (!imageUrl) {
        throw new Error("YOSOYYO no devolvió la captura.");
      }

      await sendSuccessReact();
      await sendImageFromURL(imageUrl, `🖥️ *Captura de* ${fullArgs.trim()}`);
    } catch (error) {
      await sendErrorReply(error.message);
    }
  },
};
