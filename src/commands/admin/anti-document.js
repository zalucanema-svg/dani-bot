import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import {
  isActiveGroupRestriction,
  updateIsActiveGroupRestriction,
} from "../../utils/database.js";
import { isFalse, isTrue } from "../../utils/index.js";

export default {
  name: "anti-document",
  description:
    "Activa/desactiva la función anti-documento en el grupo, eliminando el mensaje de documento si está activada. 🐱👾",
  commands: ["anti-document", "anti-doc", "anti-documento", "anti-documentos"],
  usage: `${PREFIX}anti-document (1/0)`,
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
    const antiDocumentOn = isTrue(args[0]);
    const antiDocumentOff = isFalse(args[0]);
    if (!antiDocumentOn && !antiDocumentOff) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)! 🐱👾",
      );
    }
    const hasActive =
      antiDocumentOn && isActiveGroupRestriction(remoteJid, "anti-document");
    const hasInactive =
      antiDocumentOff && !isActiveGroupRestriction(remoteJid, "anti-document");

    if (hasActive || hasInactive) {
      throw new WarningError(
        `¡La función anti-documento ya está ${
          antiDocumentOn ? "activada" : "desactivada"
        }! 🐱👾`,
      );
    }
    updateIsActiveGroupRestriction(remoteJid, "anti-document", antiDocumentOn);
    const status = antiDocumentOn ? "activada" : "desactivada";
    await sendSuccessReply(`¡Anti-documento ${status} correctamente! 🐱👾`);
  },
};