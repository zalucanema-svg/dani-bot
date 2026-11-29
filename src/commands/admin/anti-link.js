import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import {
  activateAntiLinkGroup,
  deactivateAntiLinkGroup,
  isActiveAntiLinkGroup,
} from "../../utils/database.js";
import { isFalse, isTrue } from "../../utils/index.js";

export default {
  name: "anti-link",
  description: "Activa/desactiva la función anti-link en el grupo. 🐱👾",
  commands: ["anti-link"],
  usage: `${PREFIX}anti-link (1/0)`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ args, sendReply, sendSuccessReact, remoteJid }) => {
    if (!args.length) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)! 🐱👾",
      );
    }
    const antiLinkOn = isTrue(args[0]);
    const antiLinkOff = isFalse(args[0]);
    if (!antiLinkOn && !antiLinkOff) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)! 🐱👾",
      );
    }
    const hasActive = antiLinkOn && isActiveAntiLinkGroup(remoteJid);
    const hasInactive = antiLinkOff && !isActiveAntiLinkGroup(remoteJid);
    if (hasActive || hasInactive) {
      throw new WarningError(
        `¡La función anti-link ya está ${
          antiLinkOn ? "activada" : "desactivada"
        }! 🐱👾`,
      );
    }
    if (antiLinkOn) {
      activateAntiLinkGroup(remoteJid);
    } else {
      deactivateAntiLinkGroup(remoteJid);
    }
    await sendSuccessReact();
    const context = antiLinkOn ? "activada" : "desactivada";
    await sendReply(`¡Anti-link ${context} correctamente! 🐱👾`);
  },
};