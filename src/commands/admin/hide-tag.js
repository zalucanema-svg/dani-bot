import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";

export default {
  name: "hide-tag",
  description: "Este comando mencionará a todos en el grupo",
  commands: ["tagall", "hidetag", "marcar", "n"],
  usage: `${PREFIX}n <mensaje>`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    fullArgs,
    sendText,
    socket,
    remoteJid,
    sendReact,
    deleteMessage,
    webMessage,
  }) => {
    const message = fullArgs?.trim();

    if (!message) {
      throw new InvalidParameterError(
        "¡Escribe el mensaje que quieres avisar! Ejemplo: " +
          `${PREFIX}n Hola a todos`
      );
    }

    const { participants } = await socket.groupMetadata(remoteJid);
    const mentions = participants.map(({ id }) => id);

    await sendReact("📢");
    await sendText(message, mentions, { withBotEmoji: false });

    try {
      await deleteMessage(webMessage.key);
    } catch {
      // Si el bot no tiene permisos para borrar el mensaje del comando, se ignora.
    }
  },
};
