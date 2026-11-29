import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import {
  executeBotCommand,
  resolveEmbeddedBotCommand,
} from "../../utils/executeBotCommand.js";

export default {
  name: "global",
  description: "Envía un mensaje a todos los grupos.",
  commands: ["global", "aviso"],
  usage: `${PREFIX}global <mensaje>`,

  handle: async ({
    args,
    prefix,
    socket,
    startProcess,
    sendSuccessReply,
    sendErrorReply,
  }) => {
    const message = args?.join(" ").trim();

    if (!message) {
      throw new InvalidParameterError(
        `Escribe el mensaje que deseas enviar.\n\nEjemplo: ${PREFIX}global Hola a todos.\nTambién puedes incrustar un comando: ${PREFIX}global ${PREFIX}n Hola a todos.`
      );
    }

    // Si el mensaje empieza con un comando real (p. ej. `,n hola`),
    // se ejecuta dentro de cada grupo en lugar de enviarse tal cual.
    const embeddedCommand = await resolveEmbeddedBotCommand(message, prefix);

    try {
      const groups = await socket.groupFetchAllParticipating();
      const groupIds = Object.keys(groups);

      if (groupIds.length === 0) {
        return sendErrorReply("El bot no participa en ningún grupo.");
      }

      let sent = 0;
      let failed = 0;

      for (const groupId of groupIds) {
        try {
          if (embeddedCommand) {
            await executeBotCommand({
              socket,
              remoteJid: groupId,
              commandText: embeddedCommand.commandText,
              sourcePrefix: prefix,
              startProcess,
            });
          } else {
            await socket.sendMessage(groupId, {
              text: message,
            });
          }

          sent++;
        } catch {
          failed++;
        }

        await new Promise((resolve) => setTimeout(resolve, 1500));
      }

      const summary = embeddedCommand
        ? `⚙️ *COMANDO GLOBAL FINALIZADO*\n\n`
        : `📢 *MENSAJE GLOBAL FINALIZADO*\n\n`;

      await sendSuccessReply(
        summary +
          `✅ Enviados: ${sent}\n` +
          `❌ Fallidos: ${failed}\n` +
          `📊 Total de grupos: ${groupIds.length}`
      );
    } catch (error) {
      await sendErrorReply(
        "No se pudo completar el aviso global. Revisa los registros del bot."
      );
    }
  },
};
