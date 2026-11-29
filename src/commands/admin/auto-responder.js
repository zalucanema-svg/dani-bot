import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import {
  activateAutoResponderGroup,
  deactivateAutoResponderGroup,
} from "../../utils/database.js";
import { isFalse, isTrue } from "../../utils/index.js";

export default {
  name: "auto-responder",
  description: "Activa/desactiva la función de auto-responder en el grupo.",
  commands: ["auto-responder"],
  usage: `${PREFIX}auto-responder (1/0)`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ args, sendReply, sendSuccessReact, remoteJid }) => {
    if (!args.length) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)!",
      );
    }
    const autoResponder = isTrue(args[0]);
    const notAutoResponder = isFalse(args[0]);
    if (!autoResponder && !notAutoResponder) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)!",
      );
    }
    if (autoResponder) {
      activateAutoResponderGroup(remoteJid);
    } else {
      deactivateAutoResponderGroup(remoteJid);
    }
    await sendSuccessReact();
    const context = autoResponder ? "activada" : "desactivada";
    await sendReply(`¡Función de auto-responder ${context} correctamente!`);
  },
};
