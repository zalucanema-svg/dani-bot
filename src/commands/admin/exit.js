import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import {
  activateExitGroup,
  deactivateExitGroup,
  isActiveExitGroup,
} from "../../utils/database.js";
import { isFalse, isTrue } from "../../utils/index.js";

export default {
  name: "bye",
  description:
    "Activa o desactiva el mensaje de despedida del grupo. 🌸",
  commands: ["bye"],
  usage: `${PREFIX}bye (1/0)`,

  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ args, sendReply, sendSuccessReact, remoteJid }) => {
    if (!args.length) {
      throw new InvalidParameterError(
        `Usa:
        ${PREFIX}bye 1 → Activar
        ${PREFIX}bye 0 → Desactivar`,
      );
    }

    const bye = isTrue(args[0]);
    const notBye = isFalse(args[0]);

    if (!bye && !notBye) {
      throw new InvalidParameterError(
        `Debes escribir 1 o 0.
        
         ${PREFIX}bye 1
         ${PREFIX}bye 0`,
      );
    }

    const hasActive = bye && isActiveExitGroup(remoteJid);
    const hasInactive = notBye && !isActiveExitGroup(remoteJid);

    if (hasActive || hasInactive) {
      throw new WarningError(
        `El sistema de despedida ya está ${bye ? "activado" : "desactivado"}.`,
      );
    }

    if (bye) {
      activateExitGroup(remoteJid);
    } else {
      deactivateExitGroup(remoteJid);
    }

    await sendSuccessReact();

    const context = bye ? "Activada" : "Desactivada";

    await sendReply(
      `Despedida ${context} Correctamente`,
    );
  },
};
