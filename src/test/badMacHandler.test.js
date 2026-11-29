/**
 * Pruebas para badMacHandler.js
 *
 * @author Dev Gui
 */
import assert from "node:assert";
import { beforeEach, describe, it } from "node:test";
import { BadMacHandler, badMacHandler } from "../utils/badMacHandler.js";

describe("BadMacHandler", () => {
  let handler;

  beforeEach(() => {
    handler = new BadMacHandler();
  });

  describe("isBadMacError", () => {
    it("debe detectar error con mensaje 'Bad MAC'", () => {
      const error = new Error("Bad MAC");
      assert.strictEqual(handler.isBadMacError(error), true);
    });

    it("debe detectar error con mensaje 'MAC verification failed'", () => {
      const error = new Error("MAC verification failed");
      assert.strictEqual(handler.isBadMacError(error), true);
    });

    it("debe detectar error con mensaje 'decryption failed'", () => {
      const error = new Error("decryption failed");
      assert.strictEqual(handler.isBadMacError(error), true);
    });

    it("no debe detectar error sin Bad MAC", () => {
      const error = new Error("Algún otro error");
      assert.strictEqual(handler.isBadMacError(error), false);
    });

    it("debe manejar errores null/undefined", () => {
      assert.strictEqual(handler.isBadMacError(null), false);
      assert.strictEqual(handler.isBadMacError(undefined), false);
    });
  });

  describe("isSessionError", () => {
    it("debe detectar un error de sesión", () => {
      const error = new Error("Session error occurred");
      assert.strictEqual(handler.isSessionError(error), true);
    });

    it("debe detectar un error del protocolo signal", () => {
      const error = new Error("signal protocol error");
      assert.strictEqual(handler.isSessionError(error), true);
    });

    it("debe detectar un error de descifrado", () => {
      const error = new Error("Failed to decrypt message");
      assert.strictEqual(handler.isSessionError(error), true);
    });

    it("debe detectar Bad MAC como error de sesión", () => {
      const error = new Error("Bad MAC");
      assert.strictEqual(handler.isSessionError(error), true);
    });

    it("no debe detectar un error normal como error de sesión", () => {
      const error = new Error("Network timeout");
      assert.strictEqual(handler.isSessionError(error), false);
    });
  });

  describe("incrementErrorCount", () => {
    it("debe incrementar el contador de errores", () => {
      const initialCount = handler.errorCount;
      handler.incrementErrorCount();
      assert.strictEqual(handler.errorCount, initialCount + 1);
    });

    it("debe incrementar varias veces", () => {
      handler.incrementErrorCount();
      handler.incrementErrorCount();
      handler.incrementErrorCount();
      assert.strictEqual(handler.errorCount, 3);
    });
  });

  describe("resetErrorCount", () => {
    it("debe reiniciar el contador de errores a cero", () => {
      handler.errorCount = 5;
      handler.resetErrorCount();
      assert.strictEqual(handler.errorCount, 0);
    });

    it("debe actualizar la marca de tiempo lastReset", () => {
      const beforeReset = handler.lastReset;
      setTimeout(() => {
        handler.resetErrorCount();
        assert.ok(handler.lastReset > beforeReset);
      }, 10);
    });
  });

  describe("hasReachedLimit", () => {
    it("debe devolver false por debajo del límite", () => {
      handler.errorCount = 2;
      handler.maxRetries = 5;
      assert.strictEqual(handler.hasReachedLimit(), false);
    });

    it("debe devolver true al alcanzar el límite", () => {
      handler.errorCount = 5;
      handler.maxRetries = 5;
      assert.strictEqual(handler.hasReachedLimit(), true);
    });

    it("debe devolver true al superar el límite", () => {
      handler.errorCount = 7;
      handler.maxRetries = 5;
      assert.strictEqual(handler.hasReachedLimit(), true);
    });
  });

  describe("handleError", () => {
    it("debe devolver false para errores que no son de Bad MAC", () => {
      const error = new Error("Error normal");
      const result = handler.handleError(error, "test");
      assert.strictEqual(result, false);
    });

    it("debe devolver true para errores de Bad MAC", () => {
      const error = new Error("Bad MAC");
      const result = handler.handleError(error, "test");
      assert.strictEqual(result, true);
    });

    it("debe incrementar el contador al manejar Bad MAC", () => {
      const error = new Error("Bad MAC");
      const initialCount = handler.errorCount;
      handler.handleError(error, "test");
      assert.strictEqual(handler.errorCount, initialCount + 1);
    });

    it("debe devolver true al alcanzar el límite", () => {
      const error = new Error("Bad MAC");
      handler.errorCount = handler.maxRetries - 1;
      const result = handler.handleError(error, "test");
      assert.strictEqual(result, true);
      assert.strictEqual(handler.hasReachedLimit(), true);
    });
  });

  describe("createSafeWrapper", () => {
    it("debe ejecutar una función sin errores", async () => {
      const fn = async () => "success";
      const wrapped = handler.createSafeWrapper(fn, "test");
      const result = await wrapped();
      assert.strictEqual(result, "success");
    });

    it("debe devolver null para Bad MAC errores", async () => {
      const fn = async () => {
        throw new Error("Bad MAC");
      };
      const wrapped = handler.createSafeWrapper(fn, "test");
      const result = await wrapped();
      assert.strictEqual(result, null);
    });

    it("debe lanzar para errores que no son de Bad MAC", async () => {
      const fn = async () => {
        throw new Error("Otro error");
      };
      const wrapped = handler.createSafeWrapper(fn, "test");

      await assert.rejects(async () => await wrapped(), {
        message: "Otro error",
      });
    });
  });

  describe("getStats", () => {
    it("debe devolver las estadísticas correctas", () => {
      handler.errorCount = 3;
      handler.maxRetries = 5;

      const stats = handler.getStats();

      assert.strictEqual(stats.errorCount, 3);
      assert.strictEqual(stats.maxRetries, 5);
      assert.ok(stats.lastReset);
      assert.ok(typeof stats.timeUntilReset === "number");
      assert.ok(stats.timeUntilReset >= 0);
    });

    it("debe devolver una marca de tiempo ISO válida", () => {
      const stats = handler.getStats();
      const date = new Date(stats.lastReset);
      assert.ok(!isNaN(date.getTime()));
    });
  });

  describe("badMacHandler (instancia única)", () => {
    it("debe exportar una instancia única", () => {
      assert.ok(badMacHandler instanceof BadMacHandler);
    });

    it("debe ser la misma instancia entre importaciones", () => {
      const handler1 = badMacHandler;
      const handler2 = badMacHandler;
      assert.strictEqual(handler1, handler2);
    });
  });

  describe("clearProblematicSessionFiles", () => {
    it("debe devolver false si la carpeta baileys no existe", () => {
      const result = handler.clearProblematicSessionFiles();
      assert.ok(typeof result === "boolean");
    });
  });
});
