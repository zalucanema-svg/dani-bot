import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import {
  isActiveGroupRestriction,
  updateIsActiveGroupRestriction,
} from "../../utils/database.js";
import { isFalse, isTrue } from "../../utils/index.js";

export default {
  name: "anti-status-grupo",
  description:
    "Activa/desactiva la función anti-status-grupo en el grupo, expulsando a quien marque un estado en el grupo.",
  commands: [
    "anti-status-grupo",
    "anti-marcacao-status-grupo",
    "anti-marcação-status-grupo",
  ],
  usage: `${PREFIX}anti-status-grupo (1/0)`,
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
    const antiStatusGrupoOn = isTrue(args[0]);
    const antiStatusGrupoOff = isFalse(args[0]);
    if (!antiStatusGrupoOn && !antiStatusGrupoOff) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)!",
      );
    }
    const hasActive =
      antiStatusGrupoOn &&
      isActiveGroupRestriction(remoteJid, "anti-status-grupo");
    const hasInactive =
      antiStatusGrupoOff &&
      !isActiveGroupRestriction(remoteJid, "anti-status-grupo");
    if (hasActive || hasInactive) {
      throw new WarningError(
        `La función anti-status-grupo ya está ${
          antiStatusGrupoOn ? "activada" : "desactivada"
        }!`,
      );
    }
    updateIsActiveGroupRestriction(
      remoteJid,
      "anti-status-grupo",
      antiStatusGrupoOn,
    );
    const status = antiStatusGrupoOn ? "activada" : "desactivada";
    await sendSuccessReply(`¡Anti-status-grupo ${status} correctamente!`);
  },
};
