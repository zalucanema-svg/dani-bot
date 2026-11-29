import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import {
  activateOnlyAdmins,
  deactivateOnlyAdmins,
  isActiveOnlyAdmins,
} from "../../utils/database.js";
import { isFalse, isTrue } from "../../utils/index.js";

export default {
  name: "only-admin",
  description: "Permite que solo los administradores usen mis comandos.",
  commands: [
    "only-admin",
    "only-adm",
    "only-administrator",
    "only-administrators",
    "only-admins",
    "so-adm",
    "so-admin",
    "so-administrador",
    "so-administradores",
    "so-admins",
  ],
  usage: `${PREFIX}only-admin 1`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ args, sendReply, sendSuccessReact, remoteJid }) => {
    if (!args.length) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)!",
      );
    }
    const onlyAdminOn = isTrue(args[0]);
    const onlyAdminOff = isFalse(args[0]);
    if (!onlyAdminOn && !onlyAdminOff) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)!",
      );
    }
    const hasActive = onlyAdminOn && isActiveOnlyAdmins(remoteJid);
    const hasInactive = onlyAdminOff && !isActiveOnlyAdmins(remoteJid);
    if (hasActive || hasInactive) {
      throw new WarningError(
        `¡La función de que solo los administradores usen mis comandos ya está ${
          onlyAdminOn ? "activada" : "desactivada"
        }!`,
      );
    }
    if (onlyAdminOn) {
      activateOnlyAdmins(remoteJid);
    } else {
      deactivateOnlyAdmins(remoteJid);
    }
    await sendSuccessReact();
    const context = onlyAdminOn ? "activada" : "desactivada";
    await sendReply(
      `¡Función de que solo los administradores usen mis comandos ${context} correctamente!`,
    );
  },
};
