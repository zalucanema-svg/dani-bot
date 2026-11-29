import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import {
  isActiveGroupRestriction,
  updateIsActiveGroupRestriction,
} from "../../utils/database.js";
import { isFalse, isTrue } from "../../utils/index.js";

export default {
  name: "anti-video",
  description:
    "Activa/desactiva la función anti-video en el grupo, eliminando el mensaje de vídeo si está activada.",
  commands: ["anti-video", "anti-videos"],
  usage: `${PREFIX}anti-video (1/0)`,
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
    const antiVideoOn = isTrue(args[0]);
    const antiVideoOff = isFalse(args[0]);
    if (!antiVideoOn && !antiVideoOff) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)!",
      );
    }
    const hasActive =
      antiVideoOn && isActiveGroupRestriction(remoteJid, "anti-video");
    const hasInactive =
      antiVideoOff && !isActiveGroupRestriction(remoteJid, "anti-video");
    if (hasActive || hasInactive) {
      throw new WarningError(
        `La función anti-video ya está ${
          antiVideoOn ? "activada" : "desactivada"
        }!`,
      );
    }
    updateIsActiveGroupRestriction(remoteJid, "anti-video", antiVideoOn);
    const status = antiVideoOn ? "activada" : "desactivada";
    await sendSuccessReply(`¡Anti-video ${status} correctamente!`);
  },
};
