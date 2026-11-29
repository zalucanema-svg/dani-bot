/**
 * Enrutador
 * de comandos.
 *
 * @author Dev Gui
 */
import {
  BOT_EMOJI,
  ONLY_GROUP_ID,
  YOSOYYO_API_BASE_URL,
} from "../config.js";
import {
  DangerError,
  InvalidParameterError,
  WarningError,
} from "../errors/index.js";
import {
  checkPermission,
  hasTypeAndCommand,
  isAdmin,
  isBotOwner,
  isLink,
  verifyPrefix,
} from "../middlewares/index.js";
import { processAutoSticker } from "../services/sticker.js";
import { badMacHandler } from "./badMacHandler.js";
import {
  getAutoResponderResponse,
  getPrefix,
  isActiveAntiLinkGroup,
  isActiveAutoResponderGroup,
  isActiveAutoStickerGroup,
  isActiveGroup,
  isActiveOnlyAdmins,
} from "./database.js";
import { findCommandImport, GLOBAL_COMMAND_NAMES } from "./index.js";
import { errorLog } from "./logger.js";

/**
 * @param {CommandHandleProps} paramsHandler
 * @param {number} startProcess
 */
export async function dynamicCommand(paramsHandler, startProcess) {
  const {
    commandName,
    fullMessage,
    prefix,
    remoteJid,
    sendErrorReply,
    sendReact,
    sendReply,
    sendWarningReply,
    socket,
    userLid,
    webMessage,
  } = paramsHandler;

  // Comando incrustado en ,global: lo ejecuta el bot consigo mismo.
  const isBotSelfCommand = paramsHandler.isBotSelfCommand === true;

  const activeGroup = isActiveGroup(remoteJid);

  if (
    !isBotSelfCommand &&
    activeGroup &&
    isActiveAntiLinkGroup(remoteJid) &&
    isLink(fullMessage)
  ) {
    if (!userLid) {
      return;
    }

    if (!(await isAdmin({ remoteJid, userLid, socket }))) {
      await socket.groupParticipantsUpdate(remoteJid, [userLid], "remove");

      await sendReply(
        "¡Anti-enlaces activado! ¡Has sido expulsado por enviar un enlace!"
      );

      await socket.sendMessage(remoteJid, {
        delete: {
          remoteJid,
          fromMe: false,
          id: webMessage.key.id,
          participant: webMessage.key.participant,
        },
      });

      return;
    }
  }

  if (
    !isBotSelfCommand &&
    activeGroup &&
    isActiveAutoStickerGroup(remoteJid)
  ) {
    const processed = await processAutoSticker(paramsHandler);

    if (processed) {
      return;
    }
  }

  const { type, command } = await findCommandImport(commandName);

  if (isBotSelfCommand && GLOBAL_COMMAND_NAMES.includes(command.name)) {
    await sendWarningReply(
      "¡No puedes ejecutar ,global dentro de un comando incrustado!"
    );
    return;
  }

  if (ONLY_GROUP_ID && ONLY_GROUP_ID !== remoteJid) {
    return;
  }

  // El bot ya es owner de sus propios comandos: no necesita permisos de grupo.
  if (!isBotSelfCommand && activeGroup) {
    if (
      !verifyPrefix(prefix, remoteJid) ||
      !hasTypeAndCommand({ type, command })
    ) {
      if (isActiveAutoResponderGroup(remoteJid)) {
        const response = getAutoResponderResponse(fullMessage);

        if (response) {
          await sendReply(response);
        }
      }

      if (fullMessage.toLocaleLowerCase().includes("prefixo")) {
        await sendReact(BOT_EMOJI);
        const groupPrefix = getPrefix(remoteJid);
        await sendReply(
          `El valor predeterminado es: ${groupPrefix}\nUsa ${groupPrefix}menu para ver los comandos disponibles!`
        );
      }

      return;
    }

    if (!(await checkPermission({ type, ...paramsHandler }))) {
      await sendErrorReply(
        "¡No tienes permiso para ejecutar este comando!"
      );
      return;
    }

    if (
      isActiveOnlyAdmins(remoteJid) &&
      !(await isAdmin({ remoteJid, userLid, socket }))
    ) {
      await sendWarningReply(
        "¡Solo los administradores pueden ejecutar comandos!"
      );
      return;
    }
  }

  if (!isBotSelfCommand && !isBotOwner({ userLid }) && !activeGroup) {
    if (
      verifyPrefix(prefix, remoteJid) &&
      hasTypeAndCommand({ type, command })
    ) {
      if (command.name !== "on") {
        await sendWarningReply(
          "¡Este grupo está desactivado! Pide al dueño del grupo que active el bot!"
        );
        return;
      }

      if (!(await checkPermission({ type, ...paramsHandler }))) {
        await sendErrorReply(
          "¡No tienes permiso para ejecutar este comando!"
        );
        return;
      }
    } else {
      return;
    }
  }

  if (!verifyPrefix(prefix, remoteJid)) {
    return;
  }

  const groupPrefix = getPrefix(remoteJid);

  if (fullMessage === groupPrefix) {
    await sendReact(BOT_EMOJI);
    await sendReply(
      `¡Este es mi prefijo! Usa ${groupPrefix}menu para ver los comandos disponibles!`
    );

    return;
  }

  if (!hasTypeAndCommand({ type, command })) {
    await sendWarningReply(
      `¡Comando no encontrado! Usa ${groupPrefix}menu para ver los comandos disponibles!`
    );

    return;
  }

  try {
    await command.handle({
      ...paramsHandler,
      type,
      startProcess,
    });
  } catch (error) {
    if (badMacHandler.handleError(error, `command:${command?.name}`)) {
      await sendWarningReply(
        "Error temporal de sincronización. Inténtalo de nuevo en unos segundos."
      );
      return;
    }

    if (badMacHandler.isSessionError(error)) {
      errorLog(
        `Error de sesión durante la ejecución del comando ${command?.name}: ${error.message}`
      );
      await sendWarningReply(
        "Error de comunicación. Intenta ejecutar el comando de nuevo."
      );
      return;
    }

    if (error instanceof InvalidParameterError) {
      await sendWarningReply(`¡Parámetros inválidos! ${error.message}`);
    } else if (error instanceof WarningError) {
      await sendWarningReply(error.message);
    } else if (error instanceof DangerError) {
      await sendErrorReply(error.message);
    } else if (error.isAxiosError) {
      const messageText = error.response?.data?.message || error.message;
      const url = error.config?.url || "URL no disponible";

      const isYosoyyoAPIError = url.includes(YOSOYYO_API_BASE_URL);

      await sendErrorReply(
        `Ocurrió un error al ejecutar una llamada remota a ${
          isYosoyyoAPIError ? "la API YOSOYYO" : url
        } en el comando ${command.name}!
      
📄 *Detalles*: ${messageText}`
      );
    } else {
      errorLog("Error al ejecutar el comando", error);
      await sendErrorReply(
        `Ocurrió un error al ejecutar el comando ${command.name}!
      
📄 *Detalles*: ${error.message}`
      );
    }
  }
}
