import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import {
  isActiveGroupRestriction,
  updateIsActiveGroupRestriction,
} from "../../utils/database.js";
import { isFalse, isTrue } from "../../utils/index.js";

export default {
  name: "anti-sticker",
  description:
    "Activa/desactiva la función anti-sticker en el grupo, eliminando el sticker si está activada.",
  commands: ["anti-sticker", "anti-figu", "anti-figurinha", "anti-figurinhas"],
  usage: `${PREFIX}anti-sticker (1/0)`,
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
    const antiStickerOn = isTrue(args[0]);
    const antiStickerOff = isFalse(args[0]);
    if (!antiStickerOn && !antiStickerOff) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)!",
      );
    }
    const hasActive =
      antiStickerOn && isActiveGroupRestriction(remoteJid, "anti-sticker");
    const hasInactive =
      antiStickerOff && !isActiveGroupRestriction(remoteJid, "anti-sticker");
    if (hasActive || hasInactive) {
      throw new WarningError(
        `La función anti-sticker ya está ${
          antiStickerOn ? "activada" : "desactivada"
        }!`,
      );
    }
    updateIsActiveGroupRestriction(remoteJid, "anti-sticker", antiStickerOn);
    const status = antiStickerOn ? "activada" : "desactivada";
    await sendSuccessReply(`¡Anti-sticker ${status} correctamente!`);
  },
};
