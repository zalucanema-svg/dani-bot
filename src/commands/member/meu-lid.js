import { PREFIX } from "../../config.js";
import InvalidParameterError from "../../errors/InvalidParameterError.js";

export default {
  name: "meu-lid",
  description: "Devuelve el LID de la persona",
  commands: ["meu-lid", "my-lid", "lid"],
  usage: `${PREFIX}meu-lid`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendSuccessReply, replyLid, userLid, args }) => {
    if (args.length) {
      throw new InvalidParameterError(`Ya no se puede poner el número al frente.

Para obtener tu LID:

${PREFIX}meu-lid

Para ver el LID de otra persona, debe estar en el grupo y
debes responder con el comando:

${PREFIX}lid (encima de cualquier mensaje suyo)`);
    }

    if (replyLid) {
      await sendSuccessReply(`LID del contacto mencionado: ${replyLid}`);
    } else {
      await sendSuccessReply(`Tu LID: ${userLid}`);
    }
  },
};
