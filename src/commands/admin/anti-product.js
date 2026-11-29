import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import {
  isActiveGroupRestriction,
  updateIsActiveGroupRestriction,
} from "../../utils/database.js";
import { isFalse, isTrue } from "../../utils/index.js";

export default {
  name: "anti-product",
  description:
    "Activa/desactiva la función anti-product en el grupo, eliminando el mensaje de producto si está activada.",
  commands: ["anti-product", "anti-produto", "anti-produtos"],
  usage: `${PREFIX}anti-product (1/0)`,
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
    const antiProductOn = isTrue(args[0]);
    const antiProductOff = isFalse(args[0]);
    if (!antiProductOn && !antiProductOff) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)!",
      );
    }
    const hasActive =
      antiProductOn && isActiveGroupRestriction(remoteJid, "anti-product");
    const hasInactive =
      antiProductOff && !isActiveGroupRestriction(remoteJid, "anti-product");
    if (hasActive || hasInactive) {
      throw new WarningError(
        `La función anti-product ya está ${
          antiProductOn ? "activada" : "desactivada"
        }!`,
      );
    }
    updateIsActiveGroupRestriction(remoteJid, "anti-product", antiProductOn);
    const status = antiProductOn ? "activada" : "desactivada";
    await sendSuccessReply(`¡Anti-product ${status} correctamente!`);
  },
};
