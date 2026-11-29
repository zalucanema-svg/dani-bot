/**
 * Pruebas para logger.js
 *
 * @author Dev Gui
 */
import assert from "node:assert";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import * as logger from "../utils/logger.js";

describe("Funciones del registrador", () => {
  let consoleLogMock;
  let originalConsoleLog;

  beforeEach(() => {
    originalConsoleLog = console.log;
    consoleLogMock = mock.fn();
    console.log = consoleLogMock;
  });

  afterEach(() => {
    console.log = originalConsoleLog;
  });

  describe("sayLog", () => {
    it("debe llamar a console.log con el mensaje formateado", () => {
      logger.sayLog("Prueba de mensaje");

      assert.strictEqual(consoleLogMock.mock.calls.length, 1);
      const args = consoleLogMock.mock.calls[0].arguments;
      assert.strictEqual(args[0], "\x1b[36m[DANI BOT | TALK]\x1b[0m");
      assert.strictEqual(args[1], "Prueba de mensaje");
    });

    it("debe aceptar distintos tipos de mensaje", () => {
      logger.sayLog("String");
      logger.sayLog(123);
      logger.sayLog(true);

      assert.strictEqual(consoleLogMock.mock.calls.length, 3);
    });
  });

  describe("inputLog", () => {
    it("debe llamar a console.log con el color de entrada", () => {
      logger.inputLog("Entrada del usuario");

      assert.strictEqual(consoleLogMock.mock.calls.length, 1);
      const args = consoleLogMock.mock.calls[0].arguments;
      assert.strictEqual(args[0], "\x1b[30m[DANI BOT | INPUT]\x1b[0m");
      assert.strictEqual(args[1], "Entrada del usuario");
    });
  });

  describe("infoLog", () => {
    it("debe llamar a console.log con el color azul", () => {
      logger.infoLog("Información importante");

      assert.strictEqual(consoleLogMock.mock.calls.length, 1);
      const args = consoleLogMock.mock.calls[0].arguments;
      assert.strictEqual(args[0], "\x1b[34m[DANI BOT | INFO]\x1b[0m");
      assert.strictEqual(args[1], "Información importante");
    });

    it("debe aceptar objetos como mensaje", () => {
      logger.infoLog({ key: "value" });

      assert.strictEqual(consoleLogMock.mock.calls.length, 1);
    });
  });

  describe("successLog", () => {
    it("debe llamar a console.log con el color verde", () => {
      logger.successLog("Operación exitosa");

      assert.strictEqual(consoleLogMock.mock.calls.length, 1);
      const args = consoleLogMock.mock.calls[0].arguments;
      assert.strictEqual(args[0], "\x1b[32m[DANI BOT | SUCCESS]\x1b[0m");
      assert.strictEqual(args[1], "Operación exitosa");
    });

    it("debe funcionar con números", () => {
      logger.successLog(100);

      assert.strictEqual(consoleLogMock.mock.calls.length, 1);
      const args = consoleLogMock.mock.calls[0].arguments;
      assert.strictEqual(args[1], 100);
    });
  });

  describe("errorLog", () => {
    it("debe llamar a console.log con el color rojo", () => {
      logger.errorLog("Error crítico");

      assert.strictEqual(consoleLogMock.mock.calls.length, 1);
      const args = consoleLogMock.mock.calls[0].arguments;
      assert.strictEqual(args[0], "\x1b[31m[DANI BOT | ERROR]\x1b[0m");
      assert.strictEqual(args[1], "Error crítico");
    });

    it("debe aceptar objetos de error", () => {
      const error = new Error("Prueba de error");
      logger.errorLog(error);

      assert.strictEqual(consoleLogMock.mock.calls.length, 1);
    });

    it("debe aceptar varios tipos de datos", () => {
      logger.errorLog("Cadena de error");
      logger.errorLog({ error: "Objeto de error" });
      logger.errorLog(new Error("Objeto de error"));

      assert.strictEqual(consoleLogMock.mock.calls.length, 3);
    });
  });

  describe("warningLog", () => {
    it("debe llamar a console.log con el color amarillo", () => {
      logger.warningLog("Aviso importante");

      assert.strictEqual(consoleLogMock.mock.calls.length, 1);
      const args = consoleLogMock.mock.calls[0].arguments;
      assert.strictEqual(args[0], "\x1b[33m[DANI BOT | WARNING]\x1b[0m");
      assert.strictEqual(args[1], "Aviso importante");
    });

    it("debe funcionar con cadenas vacías", () => {
      logger.warningLog("");

      assert.strictEqual(consoleLogMock.mock.calls.length, 1);
      const args = consoleLogMock.mock.calls[0].arguments;
      assert.strictEqual(args[1], "");
    });
  });

  describe("bannerLog", () => {
    it("debe mostrar el banner del bot", () => {
      logger.bannerLog();

      assert.ok(consoleLogMock.mock.calls.length > 3);
    });

    it("debe incluir texto de arte ASCII", () => {
      logger.bannerLog();

      const calls = consoleLogMock.mock.calls;
      const firstLine = calls[0].arguments[0];

      assert.ok(typeof firstLine === "string");
      assert.ok(firstLine.length > 0);
    });

    it("debe incluir información de la versión", () => {
      logger.bannerLog();

      const calls = consoleLogMock.mock.calls;
      const hasVersion = calls.some((call) => {
        const arg = call.arguments[0];
        return typeof arg === "string" && arg.includes("Versión");
      });

      assert.ok(hasVersion, "El banner debe incluir información de versión");
    });

    it("debe usar colores ANSI en el banner", () => {
      logger.bannerLog();

      const calls = consoleLogMock.mock.calls;
      const hasColors = calls.some((call) => {
        const arg = call.arguments[0];
        return typeof arg === "string" && arg.includes("\x1b[36m");
      });

      assert.ok(hasColors, "El banner debe usar códigos de color ANSI");
    });
  });

  describe("Colores ANSI", () => {
    it("todas las funciones deben restablecer el color al final", () => {
      const logFunctions = [
        { fn: logger.sayLog, name: "sayLog" },
        { fn: logger.inputLog, name: "inputLog" },
        { fn: logger.infoLog, name: "infoLog" },
        { fn: logger.successLog, name: "successLog" },
        { fn: logger.errorLog, name: "errorLog" },
        { fn: logger.warningLog, name: "warningLog" },
      ];

      for (const { fn, name } of logFunctions) {
        consoleLogMock.mock.resetCalls();
        fn("prueba");

        const args = consoleLogMock.mock.calls[0].arguments;
        const colorCode = args[0];

        assert.ok(
          colorCode.includes("\x1b[0m"),
          `${name} should include color reset code`
        );
      }
    });

    it("debe usar colores distintos para cada tipo de registro", () => {
      const colors = new Set();

      logger.sayLog("test");
      colors.add(consoleLogMock.mock.calls[0].arguments[0]);

      consoleLogMock.mock.resetCalls();
      logger.infoLog("test");
      colors.add(consoleLogMock.mock.calls[0].arguments[0]);

      consoleLogMock.mock.resetCalls();
      logger.successLog("test");
      colors.add(consoleLogMock.mock.calls[0].arguments[0]);

      consoleLogMock.mock.resetCalls();
      logger.errorLog("test");
      colors.add(consoleLogMock.mock.calls[0].arguments[0]);

      consoleLogMock.mock.resetCalls();
      logger.warningLog("test");
      colors.add(consoleLogMock.mock.calls[0].arguments[0]);

      assert.ok(colors.size >= 4, "Debe usar colores distintos");
    });
  });

  describe("Prefijos", () => {
    it("todos los registros deben tener el prefijo [DANI BOT]", () => {
      const logFunctions = [
        logger.sayLog,
        logger.inputLog,
        logger.infoLog,
        logger.successLog,
        logger.errorLog,
        logger.warningLog,
      ];

      for (const fn of logFunctions) {
        consoleLogMock.mock.resetCalls();
        fn("prueba");

        const args = consoleLogMock.mock.calls[0].arguments;
        const prefix = args[0];

        assert.ok(
          prefix.includes("DANI BOT"),
          "Debe incluir 'DANI BOT' en el prefijo"
        );
      }
    });

    it("cada tipo de registro debe tener un identificador único", () => {
      const identifiers = [];

      logger.sayLog("test");
      identifiers.push(consoleLogMock.mock.calls[0].arguments[0]);

      consoleLogMock.mock.resetCalls();
      logger.inputLog("test");
      identifiers.push(consoleLogMock.mock.calls[0].arguments[0]);

      consoleLogMock.mock.resetCalls();
      logger.infoLog("test");
      identifiers.push(consoleLogMock.mock.calls[0].arguments[0]);

      consoleLogMock.mock.resetCalls();
      logger.successLog("test");
      identifiers.push(consoleLogMock.mock.calls[0].arguments[0]);

      consoleLogMock.mock.resetCalls();
      logger.errorLog("test");
      identifiers.push(consoleLogMock.mock.calls[0].arguments[0]);

      assert.ok(identifiers.some((id) => id.includes("TALK")));
      assert.ok(identifiers.some((id) => id.includes("INPUT")));
      assert.ok(identifiers.some((id) => id.includes("INFO")));
      assert.ok(identifiers.some((id) => id.includes("SUCCESS")));
      assert.ok(identifiers.some((id) => id.includes("ERROR")));
    });
  });

  describe("Filtro de ruido de la consola", () => {
    let originalConsoleInfo;

    beforeEach(() => {
      originalConsoleInfo = console.info;
    });

    afterEach(() => {
      console.info = originalConsoleInfo;
    });

    it("debe reemplazar los registros de cierre de sesión de libsignal por una advertencia amigable", () => {
      const consoleInfoMock = mock.fn();
      console.info = consoleInfoMock;

      logger.installConsoleNoiseFilter();

      console.info("Closing session:", { registrationId: 123 });

      assert.strictEqual(consoleInfoMock.mock.calls.length, 0);
      assert.strictEqual(consoleLogMock.mock.calls.length, 1);

      const args = consoleLogMock.mock.calls[0].arguments;
      assert.strictEqual(args[0], "\x1b[33m[DANI BOT | WARNING]\x1b[0m");
      assert.ok(args[1].includes("sesión cifrada antigua"));
      assert.ok(args[1].includes("no indica un error en el bot"));
    });

    it("debe mantener visibles otros registros de console.info", () => {
      const consoleInfoMock = mock.fn();
      console.info = consoleInfoMock;

      logger.installConsoleNoiseFilter();

      console.info("Conexión establecida");

      assert.strictEqual(consoleInfoMock.mock.calls.length, 1);
      assert.strictEqual(
        consoleInfoMock.mock.calls[0].arguments[0],
        "Conexión establecida"
      );
    });
  });
});
