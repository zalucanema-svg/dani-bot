import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { setWelcomeMessage } from "../../utils/database.js";

export default {
  name: "setwelcome",
  description: "Cambia la bienvenida de este grupo.",
  commands: ["setwelcome"],
  usage: `${PREFIX}setwelcome <mensaje>`,

  handle: async ({ args, sendReply, sendSuccessReact, remoteJid }) => {
    if (!args.length) {
      throw new InvalidParameterError(
        `Escribe el mensaje que quieres usar.\n\nEjemplo: ${PREFIX}setwelcome Bienvenid@ @member`,
      );
    }

    const message = args.join(" ").trim();

    setWelcomeMessage(remoteJid, message);

    await sendSuccessReact();
    await sendReply("Bienvenida personalizada guardada para este grupo.");
  },
};