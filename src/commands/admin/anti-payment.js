import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import {
  isActiveGroupRestriction,
  updateIsActiveGroupRestriction,
} from "../../utils/database.js";
import { isFalse, isTrue } from "../../utils/index.js";

export default {
  name: "anti-payment",
  description:
    "Activa/desactiva la función anti-payment en el grupo, cerrando el grupo, expulsando al autor y limpiando el chat.",
  commands: ["anti-payment", "anti-pagamento"],
  usage: `${PREFIX}anti-payment (1/0)`,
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
    const antiPaymentOn = isTrue(args[0]);
    const antiPaymentOff = isFalse(args[0]);
    if (!antiPaymentOn && !antiPaymentOff) {
      throw new InvalidParameterError(
        "¡Debes escribir 1 o 0 (activar o desactivar)!",
      );
    }
    const hasActive =
      antiPaymentOn && isActiveGroupRestriction(remoteJid, "anti-payment");
    const hasInactive =
      antiPaymentOff && !isActiveGroupRestriction(remoteJid, "anti-payment");
    if (hasActive || hasInactive) {
      throw new WarningError(
        `La función anti-payment ya está ${
          antiPaymentOn ? "activada" : "desactivada"
        }!`,
      );
    }
    updateIsActiveGroupRestriction(remoteJid, "anti-payment", antiPaymentOn);
    const status = antiPaymentOn ? "activada" : "desactivada";
    await sendSuccessReply(`¡Anti-payment ${status} correctamente!`);
  },
};
