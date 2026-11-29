import { PREFIX } from "../../config.js";
import { WarningError } from "../../errors/index.js";
import { deactivateGroup } from "../../utils/database.js";

export default {
  name: "off",
  description: "🔴 Desactiva el bot en el grupo.",
  commands: ["off", "bangp"],
  usage: `${PREFIX}off`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendSuccessReply, remoteJid, isGroup }) => {
    if (!isGroup) {
      throw new WarningError(
        "⚠️ Este comando debe utilizarse dentro de un grupo.\n\n🐱👾 Entra a un grupo y vuelve a ejecutar el comando para desactivar el bot."
      );
    }
    deactivateGroup(remoteJid);
    await sendSuccessReply(
      "🔴 ¡Bot desactivado en el grupo!\n\n🤖 El bot dejará de responder a los comandos en este grupo.\n🐱👾 Si quieres volver a activarlo, utiliza el comando correspondiente."
    );
  },
};