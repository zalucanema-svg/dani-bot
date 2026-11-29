import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { addAutoResponderItem } from "../../utils/database.js";

export default {
  name: "add-auto-responder",
  description: "Añade un término al auto-responder 🐱👾",
  commands: ["add-auto-responder", "add-auto", "responder"],
  usage: `${PREFIX}add-auto-responder término / qué debo responder`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendSuccessReply, prefix, sendErrorReply, fullArgs }) => {
    const parts = fullArgs.split(/\s\/\s/);

    if (parts.length !== 2) {
      throw new InvalidParameterError(`Debes indicar el término y la respuesta del auto-responder de la siguiente forma:

${prefix}add-auto-responder término / qué debo responder`);
    }

    const [term, response] = parts;

    const success = await addAutoResponderItem(term, response);

    if (!success) {
      await sendErrorReply(`¡El término "${term}" ya existe en el auto-responder! 🐱👾`);
      return;
    }

    await sendSuccessReply(
      `El término "${term}" fue añadido al auto-responder con la respuesta "${response}". 🐱👾`
    );
  },
};