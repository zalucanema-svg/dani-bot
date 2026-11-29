import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { refreshYosoyyoApiKeyStatus } from "../../services/yosoyyo-api.js";
import { setYosoyyoApiToken } from "../../utils/database.js";

export default {
  name: "set-yosoyyo-api-token",
  description: "🔑 Cambia la API Key de YOSOYYO.",
  commands: [
    "set-yosoyyo-api-token",
    "set-yosoyyo-key",
    "altera-yosoyyo-api-token",
    "alterar-yosoyyo-api-token",
    "muda-yosoyyo-api-token",
    "mudar-yosoyyo-api-token",
    "yosoyyo-api-token",
  ],
  usage: `${PREFIX}set-yosoyyo-api-token tu_api_key_aqui`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ args, sendSuccessReply }) => {
    if (!args.length) {
      throw new InvalidParameterError(
        "⚠️ ¡Debes proporcionar una API Key!\n\n🔑 Escribe la key de YOSOYYO después del comando.",
      );
    }

    const apiKey = args[0].trim();

    if (apiKey.length < 8 || apiKey.length > 128) {
      throw new InvalidParameterError(
        "⚠️ ¡La API Key debe tener entre 8 y 128 caracteres!",
      );
    }

    setYosoyyoApiToken(apiKey);
    refreshYosoyyoApiKeyStatus();

    await sendSuccessReply(
      `🔑 ¡API Key de YOSOYYO cambiada correctamente!\n\nConsíguela en: https://api-yosoyyo-api-ofc.onrender.com/`,
    );
  },
};
