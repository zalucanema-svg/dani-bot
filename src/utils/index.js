/**
 * Funciones diversas.
 *
 * @author Dev Gui
 */
import axios from "axios";
import {
  delay,
  downloadContentFromMessage,
  normalizeMessageContent,
} from "baileys";
import { writeFile } from "fs/promises";
import { exec } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { pathToFileURL } from "node:url";
import { ASSETS_DIR, COMMANDS_DIR, PREFIX, TEMP_DIR } from "../config.js";
import { errorLog } from "./logger.js";

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");
}

const PREFIX_REGEX = new RegExp(`^[${escapeRegExp(PREFIX)}]+`);
const splitRegexCache = new Map();

// Comandos que no pueden incrustarse en ,global (evitan bucles de difusión).
export const GLOBAL_COMMAND_NAMES = ["global", "aviso"];

export function question(message) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => rl.question(message, resolve));
}

function extractInteractiveResponseId(paramsJson) {
  if (!paramsJson) {
    return null;
  }

  try {
    const params = JSON.parse(paramsJson);

    return (
      params.id ||
      params.selectedId ||
      params.selectedRowId ||
      params.rowId ||
      params.buttonId ||
      params.button_id ||
      null
    );
  } catch {
    return null;
  }
}

export function extractDataFromMessage(webMessage) {
  const textMessage = webMessage.message?.conversation;
  const extendedTextMessage = webMessage.message?.extendedTextMessage;
  const extendedTextMessageText = extendedTextMessage?.text;
  const imageTextMessage = webMessage.message?.imageMessage?.caption;
  const videoTextMessage = webMessage.message?.videoMessage?.caption;
  const buttonsResponseMessage =
    webMessage.message?.buttonsResponseMessage?.selectedButtonId;
  const templateButtonReplyMessage =
    webMessage.message?.templateButtonReplyMessage?.selectedId;
  const listResponseMessage =
    webMessage.message?.listResponseMessage?.singleSelectReply?.selectedRowId;
  const interactiveResponseMessage =
    webMessage.message?.interactiveResponseMessage?.nativeFlowResponseMessage;
  const interactiveResponseId = extractInteractiveResponseId(
    interactiveResponseMessage?.paramsJson,
  );

  let fullMessage =
    textMessage ||
    extendedTextMessageText ||
    imageTextMessage ||
    videoTextMessage ||
    buttonsResponseMessage ||
    templateButtonReplyMessage ||
    listResponseMessage ||
    interactiveResponseId;

  if (!fullMessage) {
    fullMessage = "#auto-command";
  }

  const isReply =
    !!extendedTextMessage && !!extendedTextMessage.contextInfo?.quotedMessage;

  const replyLid =
    !!extendedTextMessage && !!extendedTextMessage.contextInfo?.participant
      ? extendedTextMessage.contextInfo.participant
      : null;

  const replyTextType1 =
    extendedTextMessage?.contextInfo?.quotedMessage?.conversation;

  const replyTextType2 =
    extendedTextMessage?.contextInfo?.quotedMessage?.extendedTextMessage?.text;

  const replyTextType3 =
    extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage?.caption;

  const replyText = replyTextType1 || replyTextType2 || replyTextType3 || "";

  const userLid = webMessage?.key?.participant?.replace(
    /:[0-9][0-9]|:[0-9]/g,
    "",
  );

  const [command, ...args] = fullMessage.split(" ");
  const prefix = command.charAt(0);

  const commandWithoutPrefix = command.replace(PREFIX_REGEX, "");

  return {
    args: splitByCharacters(args.join(" "), ["\\", "|", "/"]),
    commandName: formatCommand(commandWithoutPrefix),
    fullArgs: args.join(" "),
    fullMessage,
    isReply,
    prefix,
    remoteJid: webMessage?.key?.remoteJid,
    replyLid,
    replyText,
    userLid,
  };
}

export function splitByCharacters(str, characters) {
  const key = JSON.stringify(characters);
  let regex = splitRegexCache.get(key);

  if (!regex) {
    const escaped = characters.map((char) => (char === "\\" ? "\\\\" : char));
    regex = new RegExp(`[${escaped.join("")}]`);
    splitRegexCache.set(key, regex);
  }

  return str
    .split(regex)
    .map((str) => str.trim())
    .filter(Boolean);
}

export function formatCommand(text) {
  return onlyLettersAndNumbers(
    removeAccentsAndSpecialCharacters(text.toLocaleLowerCase().trim()),
  );
}

export function isGroup(remoteJid) {
  return remoteJid.endsWith("@g.us");
}

export function onlyLettersAndNumbers(text) {
  return text.replace(/[^a-zA-Z0-9]/g, "");
}

export function removeAccentsAndSpecialCharacters(text) {
  if (!text) return "";

  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function isTrue(word) {
  if (!word) return false;

  return ["1", "ativar", "ligado", "ligar", "on", "sim", "true"].includes(
    removeAccentsAndSpecialCharacters(word.toLowerCase()),
  );
}

export function isFalse(word) {
  if (!word) return false;

  return [
    "0",
    "desativar",
    "desligado",
    "desligar",
    "off",
    "nao",
    "não",
    "false",
  ].includes(removeAccentsAndSpecialCharacters(word.toLowerCase()));
}

export function baileysIs(webMessage, context) {
  return !!getContent(webMessage, context);
}

export function getContent(webMessage, context) {
  const contentKey = `${context}Message`;
  const message = webMessage?.message;

  if (!message) {
    return undefined;
  }

  // normalizeMessageContent desenvuelve ephemeral, viewOnce (V1, V2 y
  // V2Extension), documentWithCaption y demás envoltorios de Baileys.
  const currentContent = normalizeMessageContent(message);

  if (currentContent?.[contentKey]) {
    return currentContent[contentKey];
  }

  const quotedMessage =
    currentContent?.extendedTextMessage?.contextInfo?.quotedMessage;

  if (!quotedMessage) {
    return undefined;
  }

  return normalizeMessageContent(quotedMessage)?.[contentKey];
}

export function getExtensionFromMimeType(mimeType, fallback = "bin") {
  const normalizedMimeType = mimeType?.split(";")[0].trim().toLowerCase();

  const extensionsByMimeType = {
    "audio/aac": "aac",
    "audio/flac": "flac",
    "audio/m4a": "m4a",
    "audio/mp4": "m4a",
    "audio/mpeg": "mp3",
    "audio/ogg": "ogg",
    "audio/wav": "wav",
    "audio/x-m4a": "m4a",
    "audio/x-wav": "wav",
  };

  return extensionsByMimeType[normalizedMimeType] || fallback;
}

export async function download(
  webMessage,
  fileName,
  context,
  extension,
  resolveContent = getContent
) {
  const content = await resolveContent(webMessage, context);

  if (!content) {
    return null;
  }

  const stream = await downloadContentFromMessage(content, context);

  let buffer = Buffer.from([]);

  for await (const chunk of stream) {
    buffer = Buffer.concat([buffer, chunk]);
  }

  const filePath = path.resolve(TEMP_DIR, `${fileName}.${extension}`);

  await writeFile(filePath, buffer);

  return filePath;
}

export function readDirectoryRecursive(dir) {
  const results = [];
  const list = fs.readdirSync(dir, { withFileTypes: true });

  for (const item of list) {
    const itemPath = path.join(dir, item.name);
    if (item.isDirectory()) {
      results.push(...readDirectoryRecursive(itemPath));
    } else if (
      !item.name.startsWith("_") &&
      (item.name.endsWith(".js") || item.name.endsWith(".ts"))
    ) {
      results.push(itemPath);
    }
  }

  return results;
}

let commandRegistry = null;

function listCommandDirectories(dir = COMMANDS_DIR, results = []) {
  results.push(dir);

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      listCommandDirectories(path.join(dir, entry.name), results);
    }
  }

  return results;
}

function getCommandDirectoriesStamp() {
  const stamps = {};

  for (const dir of listCommandDirectories()) {
    try {
      const { mtimeMs, ctimeMs } = fs.statSync(dir);

      stamps[dir] = `${mtimeMs}|${ctimeMs}`;
    } catch (error) {
      if (error?.code !== "ENOENT") {
        throw error;
      }

      stamps[dir] = "missing";
    }
  }

  return stamps;
}

function isCommandRegistryStale() {
  if (!commandRegistry) {
    return true;
  }

  const stamps = getCommandDirectoriesStamp();
  const keys = new Set([...Object.keys(stamps), ...Object.keys(commandRegistry.stamps)]);

  for (const key of keys) {
    if (stamps[key] !== commandRegistry.stamps[key]) {
      return true;
    }
  }

  return false;
}

async function getCommandRegistry() {
  if (!isCommandRegistryStale()) {
    return commandRegistry;
  }

  const commandImports = await readCommandImports();
  const byAlias = new Map();

  for (const [type, commands] of Object.entries(commandImports)) {
    if (!commands.length) {
      continue;
    }

    for (const cmd of commands) {
      if (!Array.isArray(cmd?.commands)) {
        errorLog(
          `Error en el comando del tipo "${type}": La propiedad "commands" debe existir y ser un ["array"] con los nombres de los comandos! Archivo incorrecto: ${cmd.name}.js`,
        );

        continue;
      }

      for (const cmdName of cmd.commands) {
        const alias = formatCommand(cmdName);
        const registered = byAlias.get(alias);

        if (!registered) {
          byAlias.set(alias, { type, command: cmd });
        } else if (registered.command !== cmd) {
          errorLog(
            `Alias duplicado "${cmdName}" en "${registered.command.name}" y "${cmd.name}". Se conserva el primero.`
          );
        }
      }
    }
  }

  commandRegistry = { byAlias, stamps: getCommandDirectoriesStamp() };

  return commandRegistry;
}

export async function findCommandImport(commandName) {
  const { byAlias } = await getCommandRegistry();
  const alias = commandName ? formatCommand(commandName) : "";

  return byAlias.get(alias) || { type: "", command: null };
}

export function invalidateCommandRegistry() {
  commandRegistry = null;
}

export async function readCommandImports() {
  const subdirectories = fs
    .readdirSync(COMMANDS_DIR, { withFileTypes: true })
    .filter((directory) => directory.isDirectory())
    .map((directory) => directory.name);

  const commandImports = {};

  await Promise.all(
    subdirectories.map(async (subdir) => {
      const subdirectoryPath = path.join(COMMANDS_DIR, subdir);

      const files = await Promise.all(
        readDirectoryRecursive(subdirectoryPath).map(async (filePath) => {
          try {
            const module = await import(pathToFileURL(filePath).href);
            return module.default ?? module;
          } catch (err) {
            console.error(`Error al importar ${filePath}:`, err);
            return null;
          }
        }),
      );

      commandImports[subdir] = files.filter(Boolean);
    }),
  );

  return commandImports;
}

export const onlyNumbers = (text) => text.replace(/[^0-9]/g, "");

export function toUserLid(value) {
  return `${onlyNumbers(value)}@lid`;
}

export function toUserJid(value) {
  return `${onlyNumbers(value)}@s.whatsapp.net`;
}

export function getBuffer(url, options) {
  return new Promise((resolve, reject) => {
    axios({
      method: "get",
      url,
      headers: {
        DNT: 1,
        "Upgrade-Insecure-Request": 1,
        range: "bytes=0-",
      },
      ...options,
      responseType: "arraybuffer",
      proxy: options?.proxy || false,
    })
      .then((res) => {
        resolve(res.data);
      })
      .catch(reject);
  });
}

export function getRandomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function formatSecondsToMinutesAndSeconds(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function readMore() {
  const invisibleBreak = "\u200B".repeat(950);
  return invisibleBreak;
}

export function getRandomName(extension) {
  const fileName = `dani_temp_${getRandomNumber(0, 999999)}`;

  if (!extension) {
    return fileName.toString();
  }

  return `${fileName}.${extension}`;
}

export function removeFileIfExists(filePath) {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
  } catch (error) {
    console.error("Error al eliminar el archivo:", error);
  }

  return false;
}

export function removeFileWithTimeout(filePath, timeout = 5000) {
  setTimeout(() => {
    removeFileIfExists(filePath);
  }, timeout);
}

export function getUserName(webMessage, userLid, fallback = "usuario") {
  return (
    webMessage?.pushName ||
    webMessage?.notifyName ||
    userLid?.replace(/@lid/, "") ||
    fallback
  );
}

export async function ajustAudioByBuffer(audioBuffer, isPtt = true) {
  return new Promise((resolve, reject) => {
    const tempPath = path.resolve(
      TEMP_DIR,
      getRandomName(isPtt ? "ogg" : "mp3"),
    );

    fs.writeFileSync(tempPath, audioBuffer);

    const outputPath = path.resolve(
      TEMP_DIR,
      getRandomName(isPtt ? "ogg" : "mp3"),
    );

    const command = isPtt
      ? `ffmpeg -i "${tempPath}" -vn -c:a libopus -f ogg -b:a 48k -ac 1 -y "${outputPath}"`
      : `ffmpeg -i "${tempPath}" -vn -c:a libmp3lame -f mp3 -ar 44100 -ac 2 -b:a 128k -y "${outputPath}"`;

    exec(command, (error) => {
      if (error) {
        console.error(error);
        reject(error);
        return;
      }

      try {
        const result = {
          oldAudioPath: tempPath,
          audioPath: outputPath,
          audioBuffer: fs.readFileSync(outputPath),
        };
        resolve(result);
      } catch (readError) {
        reject(readError);
      }
    });
  });
}

export async function getImageBuffer(url, options = {}) {
  try {
    const defaultOptions = {
      method: "GET",
      headers: {
        Accept: "image/*",
      },
    };

    const fetchOptions = { ...defaultOptions, ...options };

    const response = await fetch(url, fetchOptions);

    if (!response.ok) {
      throw new Error(
        `Fallo al obtener la imagen: ${response.status} ${response.statusText}`,
      );
    }

    const buffer = await response.arrayBuffer();

    return buffer;
  } catch (error) {
    errorLog(`Error al obtener el buffer de la imagen: ${error.message}`);
    throw error;
  }
}

export async function randomDelay() {
  const values = [1000, 2000, 3000];
  return await delay(values[getRandomNumber(0, values.length - 1)]);
}

export function isAtLeastMinutesInPast(timestamp, minimumMinutes = 5) {
  const currentTimestamp = Math.floor(Date.now() / 1000);

  const diffInSeconds = currentTimestamp - timestamp;

  const diffInMinutes = Math.floor(diffInSeconds / 60);

  return diffInMinutes >= minimumMinutes;
}

export function getLastTimestampCreds() {
  const credsJson = JSON.parse(
    fs.readFileSync(
      path.resolve(ASSETS_DIR, "auth", "baileys", "creds.json"),
      "utf-8",
    ),
  );

  return credsJson.lastAccountSyncTimestamp;
}

export function extractUserLid(data) {
  if (typeof data === "string") {
    try {
      const parsed = JSON.parse(data);

      if (parsed.id) {
        return parsed.id;
      }
    } catch (e) {
      return data;
    }
  }

  if (typeof data === "object" && data !== null) {
    if (data.id) {
      return data.id;
    }
  }

  return data;
}

export function hasDirectMedia(webMessage, context) {
  return (
    webMessage?.message?.[`${context}Message`] ||
    webMessage?.message?.viewOnceMessage?.message?.[`${context}Message`] ||
    webMessage?.message?.viewOnceMessageV2?.message?.[`${context}Message`]
  );
}

export const GROUP_PARTICIPANT_ADD = 27;
export const GROUP_PARTICIPANT_LEAVE = 32;
export const isAddOrLeave = [GROUP_PARTICIPANT_ADD, GROUP_PARTICIPANT_LEAVE];

export const CODE_FENCE_LANGUAGES =
  "javascript|js|jsx|typescript|ts|tsx|bash|sh|shell|zsh|json|jsonc|yaml|yml|toml|xml|html|css|scss|go|golang|python|py|ruby|rb|php|java|kotlin|kt|rust|rs|c|cpp|csharp|cs|swift|dart|sql|graphql|md|markdown|diff|dockerfile|docker|powershell|ps1|cmd|bat|ini|env|text|txt|plaintext|vue|svelte|lua|r|perl|scala|nginx|makefile|proto|protobuf|nodejs|node";

export function normalizeWhatsAppCodeBlocks(text) {
  return String(text || "").replace(
    new RegExp(`\`\`\`(?:${CODE_FENCE_LANGUAGES})(?=[\\s\\r\\n]|$)`, "gi"),
    "```",
  );
}

export function removeUnsolicitedFollowUps(text) {
  const continuationPattern =
    /(?:^|\s)(?:se\s+quiser|se\s+preferir|caso\s+queira)[,:]?\s*(?:eu\s+)?(?:posso|te\s+(?:passo|envio|mostro|explico|ajudo)|lhe\s+(?:passo|envio|mostro|explico)|preparo|forneço)\b|^\s*(?:posso\s+(?:também\s+)?(?:te|lhe)\s+(?:passar|enviar|mostrar|explicar)|quer\s+que\s+eu\s+(?:te\s+)?(?:passe|envie|mostre|explique))/i;

  let insideCodeBlock = false;

  return String(text || "")
    .split(/\r?\n/)
    .map((line) => {
      if (line.trimStart().startsWith("```")) {
        insideCodeBlock = !insideCodeBlock;
        return line;
      }

      if (insideCodeBlock) return line;

      const match = line.match(continuationPattern);
      return match ? line.slice(0, match.index).trimEnd() : line;
    })
    .filter((line, index, lines) => line || lines[index - 1] || lines[index + 1])
    .join("\n")
    .trim();
}
