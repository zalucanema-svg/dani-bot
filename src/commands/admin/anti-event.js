import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import {
  isActiveGroupRestriction,
  updateIsActiveGroupRestriction,
} from "../../utils/database.js";
import { isFalse, isTrue } from "../../utils/index.js";

export default {
  name: "anti-event",
  description:
    "Activa/desactiva la función anti-evento en el grupo, eliminando el mensaje de evento si está activada. 🐱👾",
  commands: ["anti-event", "anti-evento", "anti-eventos"],
  usage: `${PREFIX}anti-event (1/0)`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, args, sendSuccessReply }) => {
    if (!isGroup) {
      throw new WarningError("¡Este comando solo debe ser utilizado en grupos! 🐱");
    }
    if (!args.length) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)! 👾",
      );
    }
    const antiEventOn = isTrue(args[0]);
    const antiEventOff = isFalse(args[0]);
    if (!antiEventOn && !antiEventOff) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)! 🐱👾",
      );
    }
    const hasActive =
      antiEventOn && isActiveGroupRestriction(remoteJid, "anti-event");
    const hasInactive =
      antiEventOff && !isActiveGroupRestriction(remoteJid, "anti-event");
    if (hasActive || hasInactive) {
      throw new WarningError(
        `¡La función anti-evento ya está ${
          antiEventOn ? "activada" : "desactivada"
        }! 🐱👾`,
      );
    }
    updateIsActiveGroupRestriction(remoteJid, "anti-event", antiEventOn);
    const status = antiEventOn ? "activada" : "desactivada";
    await sendSuccessReply(`¡Anti-evento ${status} correctamente! 🐱👾`);
  },
};
