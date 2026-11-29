import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Prefijo predeterminado de los comandos.
export const PREFIX = ",";

// Emoji del bot (cámbialo si prefieres).
export const BOT_EMOJI = "💎";

// Nombre del bot (cámbialo si prefieres).
export const BOT_NAME = "Dani Bot";

// Firma añadida al final de cada mensaje enviado por el bot.
export const BOT_SIGNATURE = "\n\n> *dani bot*";

// LID del bot (en este caso, el que tú usarás para ejecutar el bot).
// Para obtener el LID del bot, usa el comando <prefixo>lid respondiendo a un mensaje del número del bot
// Sustituye <prefixo> por el prefijo del bot (p. ej.: /lid).
export const BOT_LID = "192728956678223@lid";

// LID del dueño del bot (¡el tuyo!).
// Para obtener el LID del dueño del bot, usa el comando <prefixo>meu-lid
// Sustituye <prefixo> por el prefijo del bot (p. ej.: /meu-lid).
export const OWNER_LID = "46115768561848@lid";

// Directorio de los comandos
export const COMMANDS_DIR = path.join(__dirname, "commands");

// Directorio de archivos multimedia.
export const DATABASE_DIR = path.resolve(__dirname, "..", "database");

// Directorio de archivos multimedia.
export const ASSETS_DIR = path.resolve(__dirname, "..", "assets");

// Directorio de archivos temporales.
export const TEMP_DIR = path.resolve(__dirname, "..", "assets", "temp");

// Tiempo de espera en milisegundos por evento (evita baneos).
export const TIMEOUT_IN_MILLISECONDS_BY_EVENT = 500;

// El bot usa una única plataforma de APIs: YOSOYYO (ver más abajo).

// Si quieres responder solo a un grupo específico,
// pon su ID en la configuración siguiente.
// Para saber el ID del grupo, usa el comando <prefixo>get-group-id
// Sustituye <prefixo> por el prefijo del bot (p. ej.: /get-group-id).
export const ONLY_GROUP_ID = "";

// Configuración para el modo de desarrollo
// cambia el valor a ( true ) sin los paréntesis
// si quieres ver los logs de los mensajes recibidos
export const DEVELOPER_MODE = false;

// Clave de OpenAI para el comando de soporte
export const OPENAI_API_KEY = "";

// API YOSOYYO (descargas, búsquedas, IA, stickers y utilidades).
// Consigue tu key en: https://api-yosoyyo-api-ofc.onrender.com/
// También puedes cambiarla en caliente con el comando set-yosoyyo-api-token.
export const YOSOYYO_API_BASE_URL =
  "https://api-yosoyyo-api-ofc.onrender.com";
export const YOSOYYO_API_KEY = "";

// API HTTP local (solo localhost / Termux).
// Si LOCAL_API_TOKEN está vacío, el bot genera y guarda un token automáticamente.
export const LOCAL_API_ENABLED = true;
export const LOCAL_API_HOST = "127.0.0.1";
export const LOCAL_API_PORT = 3700;
export const LOCAL_API_TOKEN = "";
