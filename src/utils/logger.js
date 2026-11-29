/**
 * Logs
 *
 * @author Dev Gui
 */
import pkg from "../../package.json" with { type: "json" };

let consoleNoiseFilterInstalled = false;

export function installConsoleNoiseFilter() {
  if (consoleNoiseFilterInstalled) {
    return;
  }

  const originalConsoleInfo = console.info.bind(console);

  console.info = (...args) => {
    if (args[0] === "Closing session:") {
      warningLog(
        "WhatsApp cerró una sesión cifrada antigua para renovar las claves. Es un aviso normal de la conexión y no indica un error en el bot.",
      );
      return;
    }

    if (args[0] === "Removing old closed session:") {
      warningLog(
        "WhatsApp eliminó una sesión cifrada antigua ya cerrada. Es una limpieza normal del historial de claves y no indica un error en el bot.",
      );
      return;
    }

    originalConsoleInfo(...args);
  };

  consoleNoiseFilterInstalled = true;
}

export function sayLog(message) {
  console.log("\x1b[36m[DANI BOT | TALK]\x1b[0m", message);
}

export function inputLog(message) {
  console.log("\x1b[30m[DANI BOT | INPUT]\x1b[0m", message);
}

export function infoLog(message) {
  console.log("\x1b[34m[DANI BOT | INFO]\x1b[0m", message);
}

export function successLog(message) {
  console.log("\x1b[32m[DANI BOT | SUCCESS]\x1b[0m", message);
}

export function errorLog(message) {
  console.log("\x1b[31m[DANI BOT | ERROR]\x1b[0m", message);
}

export function warningLog(message) {
  console.log("\x1b[33m[DANI BOT | WARNING]\x1b[0m", message);
}

export function bannerLog() {
  console.log(`\x1b[36m────────────────────\x1b[0m`);
  console.log(`\x1b[36m  dani bot\x1b[0m`);
  console.log(`\x1b[36m────────────────────\x1b[0m`);
  console.log(`\x1b[36m🤖 Versión: \x1b[0m${pkg.version}\n`);
}
