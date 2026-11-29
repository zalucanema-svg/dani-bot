import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import {
  isActiveGroupRestriction,
  updateIsActiveGroupRestriction,
} from "../../utils/database.js";
import { isFalse, isTrue } from "../../utils/index.js";

export default {
  name: "anti-image",
  description:
    "Activa/desactiva la función anti-imagen en el grupo, eliminando el mensaje de imagen si está activada. 🐱👾",
  commands: ["anti-image", "anti-img", "anti-imagem", "anti-imagens"],
  usage: `${PREFIX}anti-image (1/0)`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, args, sendSuccessReply }) => {
    if (!isGroup) {
      throw new WarningError("¡Este comando solo debe ser utilizado en grupos! 🐱👾");
    }
    if (!args.length) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)! 🐱👾",
      );
    }
    const antiImageOn = isTrue(args[0]);
    const antiImageOff = isFalse(args[0]);
    if (!antiImageOn && !antiImageOff) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)! 🐱👾",
      );
    }
    const hasActive =
      antiImageOn && isActiveGroupRestriction(remoteJid, "anti-image");
    const hasInactive =
      antiImageOff && !isActiveGroupRestriction(remoteJid, "anti-image");
    if (hasActive || hasInactive) {
      throw new WarningError(
        `¡La función anti-imagen ya está ${
          antiImageOn ? "activada" : "desactivada"
        }! 🐱👾`,
      );
    }
    updateIsActiveGroupRestriction(remoteJid, "anti-image", antiImageOn);
    const status = antiImageOn ? "activada" : "desactivada";
    await sendSuccessReply(`¡Anti-imagen ${status} correctamente! 🐱👾`);
  },
};