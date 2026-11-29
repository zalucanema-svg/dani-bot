import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import { fbstalk } from "../../../services/yosoyyo-api.js";
import { errorLog } from "../../../utils/logger.js";

export default {
  name: "fb-stalk",
  description: "Obtiene información de perfiles y publicaciones de Facebook",
  commands: ["fb-stalk", "fbstalk", "fb-info"],
  usage: `${PREFIX}fb-stalk https://www.facebook.com/...`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    sendImageFromURL,
    fullArgs,
    sendWaitReact,
    sendSuccessReply,
    sendErrorReply,
  }) => {
    if (!fullArgs.length) {
      throw new InvalidParameterError("Debes enviar una URL de Facebook.");
    }

    await sendWaitReact();

    if (!fullArgs.includes("facebook.com") && !fullArgs.includes("fb.watch")) {
      throw new WarningError("El link no es de Facebook!");
    }

    try {
      const data = await fbstalk(fullArgs);

      if (!data) {
        await sendErrorReply("No se encontró información.");
        return;
      }

      let text = `🔎 *Facebook* (${data.type || "contenido"})\n\n`;

      if (data.name || data.title) {
        text += `Nombre: ${data.name || data.title}\n`;
      }

      if (data.username) {
        text += `Usuario: @${data.username}\n`;
      }

      if (data.author?.name) {
        text += `Autor: ${data.author.name}\n`;
      }

      if (data.stats?.likes) {
        text += `Likes: ${data.stats.likes}\n`;
      }

      if (data.stats?.views) {
        text += `Vistas: ${data.stats.views}\n`;
      }

      if (data.url) {
        text += `URL: ${data.url}\n`;
      }

      if (data.thumbnail) {
        await sendImageFromURL(data.thumbnail, text.trim());
      } else {
        await sendSuccessReply(text.trim());
      }
    } catch (error) {
      errorLog(JSON.stringify(error, null, 2));
      await sendErrorReply(error.message);
    }
  },
};
