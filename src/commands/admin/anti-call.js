import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import {
  isActiveGroupRestriction,
  updateIsActiveGroupRestriction,
} from "../../utils/database.js";
import { isFalse, isTrue } from "../../utils/index.js";

export default {
  name: "anti-call",
  description:
    "Activa/desactiva la función anti-call en el grupo, expulsando a quien inicie una llamada.",
  commands: ["anti-call", "anti-ligacao"],
  usage: `${PREFIX}anti-call (1/0)`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, args, sendSuccessReply }) => {
    if (!isGroup) {
      throw new WarningError("¡Este comando solo debe usarse en grupos!");
    }
    if (!args.length) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)!",
      );
    }
    const antiCallOn = isTrue(args[0]);
    const antiCallOff = isFalse(args[0]);
    if (!antiCallOn && !antiCallOff) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)!",
      );
    }
    const hasActive =
      antiCallOn && isActiveGroupRestriction(remoteJid, "anti-call");
    const hasInactive =
      antiCallOff && !isActiveGroupRestriction(remoteJid, "anti-call");
    if (hasActive || hasInactive) {
      throw new WarningError(
        `La función anti-call ya está ${
          antiCallOn ? "activada" : "desactivada"
        }!`,
      );
    }
    updateIsActiveGroupRestriction(remoteJid, "anti-call", antiCallOn);
    const status = antiCallOn ? "activada" : "desactivada";
    await sendSuccessReply(`¡Anti-call ${status} correctamente!`);
  },
};
