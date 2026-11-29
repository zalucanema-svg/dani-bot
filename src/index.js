/*
 * Si hiciste clic aquí es porque probablemente ya usaste un bot de "case" con un "index.js" de 20 mil líneas...
 * Lo sé, te entiendo!
 * ¿Qué es mejor? Que dé error en tu play, ir al archivo "play.js" y corregirlo
 * o ir a la línea 71023 del "index.js" y corregirlo?
 *
 * Imagina si pegas tu "case" mal y olvidas cerrarlo
 * o abrir un paréntesis, una llave...
 * Pones el bot a funcionar, salen varios errores y no sabes resolverlos...
 * Adivina qué haces?
 * Vuelves "a index.js" a como estaba antes, verdad?
 *
 * Eso es lo que no queremos! Queremos un código limpio, legible y fácil de mantener!
 * Creamos código para humanos, no para máquinas, así que cuanto más simple, mejor!
 *
 * A partir de ahora, vamos a cambiar la palabra "case" por "comando", vale? Vamos allá!
 *
 * ---------------- 🤖 DÓNDE ESTÁN LOS COMANDOS? 🤖 ----------------
 *
 * Encontrarás los comandos dentro de la carpeta "src/commands"
 * No lo entiendes? Vamos allá:
 *
 * Abre la carpeta "src"
 * Después, abre la carpeta "commands"
 *
 * Fíjate en que dentro hay 3 carpetas:
 *
 * - 📁 admin
 * - 📁 member
 * - 📁 owner
 *
 * Dentro de la carpeta admin hay comandos administrativos.
 * Dentro de la carpeta member hay comandos para miembros.
 * Dentro de la carpeta owner hay comandos a los que solo accede el dueño del bot/grupo!
 *
 * Simple, verdad? Ah, un detalle: no hace falta poner un "if" para saber si el comando es de admin o de dueño.
 * El bot ya lo hace por ti! Solo tienes que poner el comando en la carpeta correspondiente!
 *
 * El archivo 🤖-como-criar-comandos.js es una plantilla que puedes copiar y pegar en tu comando!
 *
 * ---------------- 🤖 DÓNDE MODIFICO EL MENÚ? 🤖 ----------------
 *
 * Abre la carpeta "src"
 * Ve al archivo "menu.js" y edita el menú!
 * Solo recuerda: haz todo dentro de las comillas invertidas (`), porque es un template string!
 *
 * No lo entiendes?
 * Mira:
 *
 * `Hola, qué tal?` - Esto está CORRECTO ✅
 *
 * Hola `qué tal?` - Esto está INCORRECTO (fíjate en que "Hola" está fuera de las comillas invertidas) ❌
 *
 * ---------------- 🤖 CÓMO CAMBIO LA FOTO DEL BOT? 🤖 ----------------
 *
 * Abre la carpeta "assets"
 * Después, abre la carpeta "images"
 * Sustituye la imagen "takeshi-bot.png" por otra de tu preferencia!
 * Solo no olvides mantener el nombre "takeshi-bot.png"
 *
 * O si lo prefieres, escribe <prefixo>set-menu-image mencionando
 * la imagen que quieres definir como foto del menú.
 *
 * ---------------- 🚀 IMPORTANTE 🚀 ----------------
 *
 * Lee el tutorial completo en: https://github.com/guiireal/takeshi-bot?tab=readme-ov-file#instala%C3%A7%C3%A3o-no-termux-
 *
 * No te saltes pasos! Léelo completo, porque es muy importante para que entiendas cómo funciona el bot!
 *
 * Por: Dev Gui
 *
 * No modifiques nada a continuación, a menos que sepas lo que estás haciendo!
 */
import { connect } from "./connection.js";
import { load } from "./loader.js";
import { startHttpApi } from "./server/http-api.js";
import { badMacHandler } from "./utils/badMacHandler.js";
import {
  bannerLog,
  errorLog,
  infoLog,
  installConsoleNoiseFilter,
  warningLog,
} from "./utils/logger.js";

installConsoleNoiseFilter();

process.on("uncaughtException", (error) => {
  if (badMacHandler.handleError(error, "uncaughtException")) {
    return;
  }

  errorLog(`Error crítico no capturado: ${error.message}`);
  errorLog(error.stack);

  if (
    !error.message.includes("ENOTFOUND") &&
    !error.message.includes("timeout")
  ) {
    process.exit(1);
  }
});

process.on("unhandledRejection", (reason) => {
  if (badMacHandler.handleError(reason, "unhandledRejection")) {
    return;
  }

  errorLog(`Promesa rechazada no tratada:`, reason);
});

async function startBot() {
  try {
    process.setMaxListeners(1500);

    bannerLog();
    infoLog("Iniciando mis componentes internos...");

    const stats = badMacHandler.getStats();
    if (stats.errorCount > 0) {
      warningLog(
        `BadMacHandler stats: ${stats.errorCount}/${stats.maxRetries} errores`,
      );
    }

    const socket = await connect();

    load(socket);

    try {
      await startHttpApi();
    } catch (error) {
      warningLog(`No se pudo iniciar la API local: ${error.message}`);
    }

    setInterval(() => {
      const currentStats = badMacHandler.getStats();
      if (currentStats.errorCount > 0) {
        warningLog(
          `BadMacHandler stats: ${currentStats.errorCount}/${currentStats.maxRetries} errores`,
        );
      }
    }, 300_000);
  } catch (error) {
    if (badMacHandler.handleError(error, "bot-startup")) {
      warningLog("Error Bad MAC durante la inicialización, intentando de nuevo...");

      setTimeout(() => {
        startBot();
      }, 5000);
      return;
    }

    errorLog(`Error al iniciar el bot: ${error.message}`);
    errorLog(error.stack);
    process.exit(1);
  }
}

startBot();


