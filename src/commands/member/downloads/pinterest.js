import { delay } from "baileys";
import { PREFIX } from "../../../config.js";
import { InvalidParameterError } from "../../../errors/index.js";
import {
  getDownloadUrl,
  pinterestSearch,
} from "../../../services/yosoyyo-api.js";
import { errorLog } from "../../../utils/logger.js";

export default {
  name: "pinterest",
  description: "Busco imágenes en Pinterest y las envío por separado.",
  commands: ["pinterest", "pin"],
  usage: `${PREFIX}pinterest gatos lindos`,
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
    if (!fullArgs.length) {
      throw new InvalidParameterError(
        "¡Debes decirme qué quieres buscar en Pinterest!",
      );
    }

    await sendWaitReact();

    try {
      const data = await pinterestSearch(fullArgs.trim(), 10);
      const results = Array.isArray(data) ? data : [];
      const images = results
        .map((item) => ({
          title: item.titulo || item.title || "",
          url: getDownloadUrl(item),
        }))
        .filter((item) => item.url)
        .slice(0, 3);

      if (!images.length) {
        await sendErrorReply("No se encontró ninguna imagen para tu búsqueda.");
        return;
      }

      await sendSuccessReact();

      for (const [index, image] of images.entries()) {
        const caption = image.title
          ? `📌 ${image.title}`
          : `📌 Resultado ${index + 1} para: ${fullArgs}`;

        await sendImageFromURL(image.url, caption);

        if (index < images.length - 1) {
          await delay(500);
        }
      }
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(error.message);
    }
  },
};
