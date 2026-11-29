import { PREFIX } from "../../config.js";
import { WarningError } from "../../errors/index.js";

export default {
  name: "get-group-id",
  description: "🔎 Obtiene el ID completo de un grupo en formato JID.",
  commands: ["get-group-id", "id-get", "id-group"],
  usage: `${PREFIX}get-group-id`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, sendSuccessReply, isGroup }) => {
    if (!isGroup) {
      throw new WarningError(
        "⚠️ Este comando debe utilizarse dentro de un grupo.\n\n🐱👾 Entra a un grupo y vuelve a ejecutar el comando para obtener su ID."
      );
    }

    await sendSuccessReply(
      `🔎 *ID del grupo*: ${remoteJid}\n\n📋 Este es el identificador completo del grupo en formato JID.\n🐱👾 Puedes utilizarlo cuando necesites identificar este grupo dentro del bot.`
    );
  },
};
