import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import {
  activateAutoStickerGroup,
  deactivateAutoStickerGroup,
  isActiveAutoStickerGroup,
} from "../../utils/database.js";
import { isFalse, isTrue } from "../../utils/index.js";

export default {
  name: "auto-sticker",
  description: "Activa/desactiva la función de auto-sticker en el grupo.",
  commands: ["auto-sticker", "auto-figu", "auto-fig", "auto-stick"],
  usage: `${PREFIX}auto-sticker (1/0)`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ args, sendReply, sendSuccessReact, remoteJid }) => {
    if (!args.length) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)!",
      );
    }

    const autoStickerOn = isTrue(args[0]);
    const autoStickerOff = isFalse(args[0]);

    if (!autoStickerOn && !autoStickerOff) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)!",
      );
    }

    const hasActive = autoStickerOn && isActiveAutoStickerGroup(remoteJid);
    const hasInactive = autoStickerOff && !isActiveAutoStickerGroup(remoteJid);

    if (hasActive || hasInactive) {
      throw new WarningError(
        `¡La función de auto-sticker ya está ${
          autoStickerOn ? "activada" : "desactivada"
        }!`,
      );
    }

    if (autoStickerOn) {
      activateAutoStickerGroup(remoteJid);
    } else {
      deactivateAutoStickerGroup(remoteJid);
    }

    await sendSuccessReact();

    const context = autoStickerOn ? "activada" : "desactivada";
    await sendReply(`¡Función de auto-sticker ${context} correctamente!`);
  },
};
