import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { welcomeBanner } from "../../services/yosoyyo-api.js";

const DEFAULT_BACKGROUND =
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&h=500&q=80";
const DEFAULT_PROFILE = "https://unavatar.io/github/andrescamilo7";

export default {
  name: "banner",
  description: "Genera un banner de bienvenida con YOSOYYO.",
  commands: ["banner", "welcome-banner", "banner-bienvenida"],
  usage: `${PREFIX}banner Bienvenido/a / URL del fondo / URL del avatar`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    fullArgs,
    sendWaitReact,
    sendSuccessReact,
    sendErrorReply,
    sendImageFromBuffer,
  }) => {
    const parts = fullArgs.split(/\s*\/\s*/).map((part) => part.trim());
    const title = parts[0];
    const backgroundUrl = parts[1] || DEFAULT_BACKGROUND;
    const profileUrl = parts[2] || DEFAULT_PROFILE;

    if (!title) {
      throw new InvalidParameterError(
        `¡Debes indicar el título del banner!\n\nEjemplo: ${PREFIX}banner Bienvenido/a`,
      );
    }

    for (const url of [backgroundUrl, profileUrl]) {
      if (!/^https?:\/\//i.test(url)) {
        throw new InvalidParameterError(
          "Las URL del fondo y del avatar deben ser válidas (http:// o https://).",
        );
      }
    }

    await sendWaitReact();

    try {
      const imageBuffer = await welcomeBanner({
        width: 1000,
        height: 500,
        backgroundUrl,
        profileUrl,
        text1: title,
        text1X: 500,
        text1Y: 350,
        text2: "YOSOYYO",
        text2X: 500,
        text2Y: 420,
      });

      await sendSuccessReact();
      await sendImageFromBuffer(imageBuffer, `🖼️ *Banner* — ${title}`);
    } catch (error) {
      await sendErrorReply(error.message);
    }
  },
};
