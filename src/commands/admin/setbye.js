import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { setExitMessage } from "../../utils/database.js";

export default {
  name: "setbye",
  description: "Cambia la despedida de este grupo.",
  commands: ["setbye"],
  usage: `${PREFIX}setbye <mensaje>`,

  handle: async ({ args, sendReply, sendSuccessReact, remoteJid }) => {
    if (!args.length) {
      throw new InvalidParameterError(
        `Escribe el mensaje que quieres usar.\n\nEjemplo: ${PREFIX}setbye 🤣 @member Volvió con su ex.`,
      );
    }

    const message = args.join(" ").trim();

    setExitMessage(remoteJid, message);

    await sendSuccessReact();
    await sendReply("Despedida personalizada guardada para este grupo 💗🌸.");
  },
};