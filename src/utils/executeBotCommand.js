/**
 * Ejecuta un comando como si lo hubiera enviado el propio bot.
 *
 * Se usa para los comandos incrustados en ,global (por ejemplo
 * `,global ,n hola`): el bot ejecuta `,n hola` dentro de cada grupo
 * con permisos de owner, sin enviar el texto literal del comando.
 *
 * @author Dev Gui
 */
import { BOT_LID, PREFIX } from "../config.js";
import { InvalidParameterError } from "../errors/index.js";
import { getPrefix } from "./database.js";
import { dynamicCommand } from "./dynamicCommand.js";
import {
  findCommandImport,
  formatCommand,
  GLOBAL_COMMAND_NAMES,
} from "./index.js";
import { loadCommonFunctions } from "./loadCommonFunctions.js";

/**
 * Detecta si un texto de ,global empieza con un comando real.
 * Devuelve null cuando debe enviarse como mensaje normal.
 */
export async function resolveEmbeddedBotCommand(text, prefix) {
  const commandText = (text || "").trim();

  if (!prefix || !commandText.startsWith(prefix)) {
    return null;
  }

  const afterPrefix = commandText.slice(prefix.length);

  if (!afterPrefix || /^\s/.test(afterPrefix)) {
    return null;
  }

  const [rawCommandName] = afterPrefix.split(/\s+/);
  const { type, command } = await findCommandImport(
    formatCommand(rawCommandName),
  );

  if (!type || !command) {
    return null;
  }

  if (GLOBAL_COMMAND_NAMES.includes(command.name)) {
    throw new InvalidParameterError(
      "¡No puedes ejecutar ,global dentro de otro ,global!",
    );
  }

  return { commandText, type, command };
}

/**
 * Ejecuta el comando incrustado en un grupo concreto.
 */
export async function executeBotCommand({
  socket,
  remoteJid,
  commandText,
  sourcePrefix = PREFIX,
  startProcess,
}) {
  const groupPrefix = getPrefix(remoteJid);
  let normalizedText = commandText.trim();

  // El prefijo puede ser distinto en el grupo de destino.
  if (
    sourcePrefix &&
    groupPrefix &&
    sourcePrefix !== groupPrefix &&
    normalizedText.startsWith(sourcePrefix)
  ) {
    normalizedText = `${groupPrefix}${normalizedText.slice(
      sourcePrefix.length,
    )}`;
  }

  // Mensaje sintético: solo alimenta el enrutador de comandos.
  // No se cita ni se reacciona a él porque no existe en WhatsApp.
  const webMessage = {
    key: {
      remoteJid,
      fromMe: true,
      id: `bot-command-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}`,
      participant: BOT_LID,
    },
    message: { conversation: normalizedText },
    messageTimestamp: Math.floor(Date.now() / 1000),
  };

  const commonFunctions = loadCommonFunctions({
    socket,
    webMessage,
    quotedMessage: null,
  });

  if (!commonFunctions) {
    return false;
  }

  await dynamicCommand(
    { ...commonFunctions, isBotSelfCommand: true },
    startProcess,
  );

  return true;
}
