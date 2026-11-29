import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import {
  isActiveGroupRestriction,
  updateIsActiveGroupRestriction,
} from "../../utils/database.js";
import { isFalse, isTrue } from "../../utils/index.js";

export default {
  name: "anti-audio",
  description:
    "Activa/desactiva la función anti-audio en el grupo, eliminando el mensaje de audio si está activada. 🐱👾",
  commands: ["anti-audio", "anti-audios"],
  usage: `${PREFIX}anti-audio (1/0)`,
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
    const antiAudioOn = isTrue(args[0]);
    const antiAudioOff = isFalse(args[0]);
    if (!antiAudioOn && !antiAudioOff) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)! 🐱👾",
      );
    }
    const hasActive =
      antiAudioOn && isActiveGroupRestriction(remoteJid, "anti-audio");
    const hasInactive =
      antiAudioOff && !isActiveGroupRestriction(remoteJid, "anti-audio");
    if (hasActive || hasInactive) {
      throw new WarningError(
        `¡La función anti-audio ya está ${
          antiAudioOn ? "activada" : "desactivada"
        }! 🐱👾`,
      );
    }
    updateIsActiveGroupRestriction(remoteJid, "anti-audio", antiAudioOn);
    const status = antiAudioOn ? "activada" : "desactivada";
    await sendSuccessReply(`¡Anti-audio ${status} correctamente! 🐱👾`);
  },
};
