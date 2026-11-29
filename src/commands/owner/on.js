import { PREFIX } from "../../config.js";
import { WarningError } from "../../errors/index.js";
import { activateGroup } from "../../utils/database.js";

export default {
  name: "on",
  description: "🟢 Activa el bot en el grupo.",
  commands: ["on"],
  usage: `${PREFIX}on`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendSuccessReply, remoteJid, isGroup }) => {
    if (!isGroup) {
      throw new WarningError(
        "⚠️ Este comando debe utilizarse dentro de un grupo.\n\n🐱👾 Entra a un grupo y vuelve a ejecutar el comando para activar el bot."
      );
    }
    activateGroup(remoteJid);
    await sendSuccessReply(
      "🟢 ¡Bot activado en el grupo!\n\n🤖 El bot ya puede responder nuevamente a los comandos de este grupo.\n🐱👾 ¡Todo listo! Puedes comenzar a utilizarlo."
    );
  },
};