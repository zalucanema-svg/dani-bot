/**
 * Pruebas para index.js (funciones utilitarias)
 *
 * @author Dev Gui
 */
import assert from "node:assert";
import { describe, it } from "node:test";
import * as utils from "../utils/index.js";

describe("Funciones utilitarias", () => {
  describe("onlyNumbers", () => {
    it("debe eliminar todos los caracteres no numéricos", () => {
      assert.strictEqual(utils.onlyNumbers("abc123def456"), "123456");
    });

    it("debe conservar solo los números", () => {
      assert.strictEqual(utils.onlyNumbers("123456"), "123456");
    });

    it("debe eliminar los caracteres especiales", () => {
      assert.strictEqual(utils.onlyNumbers("(11) 98765-4321"), "11987654321");
    });

    it("debe devolver una cadena vacía para un texto sin números", () => {
      assert.strictEqual(utils.onlyNumbers("abcdef"), "");
    });
  });

  describe("toUserLid", () => {
    it("debe convertir un número en LID", () => {
      assert.strictEqual(utils.toUserLid("5511999999999"), "5511999999999@lid");
    });

    it("debe quitar los caracteres no dígitos antes de convertir", () => {
      assert.strictEqual(
        utils.toUserLid("(55) 11 99999-9999"),
        "5511999999999@lid"
      );
    });
  });

  describe("onlyLettersAndNumbers", () => {
    it("debe conservar solo letras y números", () => {
      assert.strictEqual(utils.onlyLettersAndNumbers("abc123!@#"), "abc123");
    });

    it("debe quitar los espacios", () => {
      assert.strictEqual(
        utils.onlyLettersAndNumbers("hola mundo"),
        "holamundo"
      );
    });

    it("debe eliminar los caracteres especiales", () => {
      assert.strictEqual(
        utils.onlyLettersAndNumbers("test-command_2024"),
        "testcommand2024"
      );
    });
  });

  describe("removeAccentsAndSpecialCharacters", () => {
    it("debe quitar los acentos", () => {
      assert.strictEqual(
        utils.removeAccentsAndSpecialCharacters("café"),
        "cafe"
      );
    });

    it("debe quitar los acentos en mayúsculas", () => {
      assert.strictEqual(
        utils.removeAccentsAndSpecialCharacters("JOSÉ"),
        "JOSE"
      );
    });

    it("debe manejar varios acentos", () => {
      assert.strictEqual(
        utils.removeAccentsAndSpecialCharacters("acción es útil"),
        "accion es util"
      );
    });

    it("debe devolver una cadena vacía para null/undefined", () => {
      assert.strictEqual(utils.removeAccentsAndSpecialCharacters(null), "");
      assert.strictEqual(
        utils.removeAccentsAndSpecialCharacters(undefined),
        ""
      );
    });
  });

  describe("formatCommand", () => {
    it("debe formatear el comando en minúsculas", () => {
      assert.strictEqual(utils.formatCommand("MENU"), "menu");
    });

    it("debe quitar los acentos del comando", () => {
      assert.strictEqual(utils.formatCommand("azúcar"), "azucar");
    });

    it("debe quitar espacios y caracteres especiales", () => {
      assert.strictEqual(utils.formatCommand("mi comando!"), "micomando");
    });

    it("debe recortar el texto", () => {
      assert.strictEqual(utils.formatCommand("  comando  "), "comando");
    });
  });

  describe("isGroup", () => {
    it("debe devolver true para un JID de grupo", () => {
      assert.strictEqual(utils.isGroup("123456789@g.us"), true);
    });

    it("debe devolver false para un JID de usuario", () => {
      assert.strictEqual(utils.isGroup("5511999999999@s.whatsapp.net"), false);
    });

    it("debe devolver false para un JID de LID", () => {
      assert.strictEqual(utils.isGroup("123456789@lid"), false);
    });
  });

  describe("splitByCharacters", () => {
    it("debe dividir por barra /", () => {
      const result = utils.splitByCharacters("arg1 / arg2 / arg3", [
        "/",
        "|",
        "\\",
      ]);
      assert.deepStrictEqual(result, ["arg1", "arg2", "arg3"]);
    });

    it("debe dividir por pipe |", () => {
      const result = utils.splitByCharacters("arg1 | arg2", ["/", "|", "\\"]);
      assert.deepStrictEqual(result, ["arg1", "arg2"]);
    });

    it("debe dividir por barra inversa", () => {
      const result = utils.splitByCharacters("arg1 \\ arg2", ["/", "|", "\\"]);
      assert.deepStrictEqual(result, ["arg1", "arg2"]);
    });

    it("debe recortar cada argumento", () => {
      const result = utils.splitByCharacters("  arg1  /  arg2  ", [
        "/",
        "|",
        "\\",
      ]);
      assert.deepStrictEqual(result, ["arg1", "arg2"]);
    });

    it("debe quitar las cadenas vacías", () => {
      const result = utils.splitByCharacters("arg1 / / arg2", ["/", "|", "\\"]);
      assert.deepStrictEqual(result, ["arg1", "arg2"]);
    });
  });

  describe("extractDataFromMessage", () => {
    it("debe extraer datos de un mensaje simple", () => {
      const webMessage = {
        key: {
          remoteJid: "123456789@g.us",
          participant: "5511999999999@s.whatsapp.net",
        },
        message: {
          conversation: "=menu arg1 arg2",
        },
      };

      const data = utils.extractDataFromMessage(webMessage);

      assert.strictEqual(data.remoteJid, "123456789@g.us");
      assert.strictEqual(data.fullMessage, "=menu arg1 arg2");
      assert.strictEqual(data.commandName, "menu");
      assert.strictEqual(data.prefix, "=");
      assert.strictEqual(data.fullArgs, "arg1 arg2");
    });

    it("debe extraer datos de un mensaje extendido", () => {
      const webMessage = {
        key: {
          remoteJid: "123456789@g.us",
        },
        message: {
          extendedTextMessage: {
            text: "=comando prueba",
          },
        },
      };

      const data = utils.extractDataFromMessage(webMessage);

      assert.strictEqual(data.fullMessage, "=comando prueba");
      assert.strictEqual(data.commandName, "comando");
    });

    it("debe detectar un mensaje respondido", () => {
      const webMessage = {
        key: {
          remoteJid: "123456789@g.us",
        },
        message: {
          extendedTextMessage: {
            text: "=comando",
            contextInfo: {
              quotedMessage: {
                conversation: "mensaje original",
              },
              participant: "5511888888888@s.whatsapp.net",
            },
          },
        },
      };

      const data = utils.extractDataFromMessage(webMessage);

      assert.strictEqual(data.isReply, true);
      assert.strictEqual(data.replyLid, "5511888888888@s.whatsapp.net");
      assert.strictEqual(data.replyText, "mensaje original");
    });

    it("debe devolver valores #auto-command para un mensaje sin contenido", () => {
      const webMessage = {
        key: {
          remoteJid: "123456789@g.us",
        },
        message: {},
      };

      const data = utils.extractDataFromMessage(webMessage);

      assert.strictEqual(data.fullMessage, "#auto-command");
    });

    it("debe procesar un mensaje de imagen con pie", () => {
      const webMessage = {
        key: {
          remoteJid: "123456789@g.us",
        },
        message: {
          imageMessage: {
            caption: "=sticker",
          },
        },
      };

      const data = utils.extractDataFromMessage(webMessage);

      assert.strictEqual(data.fullMessage, "=sticker");
      assert.strictEqual(data.commandName, "sticker");
    });
  });

  describe("baileysIs", () => {
    it("debe detectar un mensaje de imagen", () => {
      const webMessage = {
        message: {
          imageMessage: { url: "..." },
        },
      };

      assert.strictEqual(utils.baileysIs(webMessage, "image"), true);
    });

    it("debe detectar un mensaje de vídeo", () => {
      const webMessage = {
        message: {
          videoMessage: { url: "..." },
        },
      };

      assert.strictEqual(utils.baileysIs(webMessage, "video"), true);
    });

    it("debe devolver false para un tipo inexistente", () => {
      const webMessage = {
        message: {
          conversation: "texto",
        },
      };

      assert.strictEqual(utils.baileysIs(webMessage, "image"), false);
    });
  });

  describe("getContent", () => {
    it("debe obtener el contenido de un mensaje de imagen", () => {
      const imageData = { url: "test.jpg" };
      const webMessage = {
        message: {
          imageMessage: imageData,
        },
      };

      const content = utils.getContent(webMessage, "image");
      assert.strictEqual(content, imageData);
    });

    it("debe obtener el contenido de un mensaje citado", () => {
      const stickerData = { url: "test.webp" };
      const webMessage = {
        message: {
          extendedTextMessage: {
            contextInfo: {
              quotedMessage: {
                stickerMessage: stickerData,
              },
            },
          },
        },
      };

      const content = utils.getContent(webMessage, "sticker");
      assert.strictEqual(content, stickerData);
    });
  });

  describe("getRandomNumber", () => {
    it("debe generar un número dentro del rango", () => {
      const num = utils.getRandomNumber(1, 10);
      assert.ok(num >= 1 && num <= 10);
    });

    it("debe devolver el mismo número cuando min=max", () => {
      const num = utils.getRandomNumber(5, 5);
      assert.strictEqual(num, 5);
    });

    it("debe generar números distintos", () => {
      const numbers = new Set();

      for (let i = 0; i < 100; i++) {
        numbers.add(utils.getRandomNumber(1, 100));
      }

      assert.ok(numbers.size > 10);
    });
  });

  describe("readMore", () => {
    it("debe devolver una cadena con caracteres invisibles", () => {
      const result = utils.readMore();
      assert.ok(typeof result === "string");
      assert.ok(result.length > 0);
    });
  });

  describe("getRandomName", () => {
    it("debe generar un nombre sin extensión", () => {
      const name = utils.getRandomName();
      assert.ok(name.startsWith("dani_temp_"));
      assert.ok(!name.includes("."));
    });

    it("debe generar un nombre con extensión", () => {
      const name = utils.getRandomName("jpg");
      assert.ok(name.startsWith("dani_temp_"));
      assert.ok(name.endsWith(".jpg"));
    });

    it("debe generar nombres distintos", () => {
      const name1 = utils.getRandomName("png");
      const name2 = utils.getRandomName("png");
      assert.notStrictEqual(name1, name2);
    });
  });

  describe("isAtLeastMinutesInPast", () => {
    it("debe devolver true para una marca de tiempo antigua", () => {
      const oldTimestamp = Math.floor(Date.now() / 1000) - 600;
      assert.strictEqual(utils.isAtLeastMinutesInPast(oldTimestamp, 5), true);
    });

    it("debe devolver false para una marca de tiempo reciente", () => {
      const recentTimestamp = Math.floor(Date.now() / 1000) - 60;
      assert.strictEqual(
        utils.isAtLeastMinutesInPast(recentTimestamp, 5),
        false
      );
    });

    it("debe devolver false para la marca de tiempo actual", () => {
      const currentTimestamp = Math.floor(Date.now() / 1000);
      assert.strictEqual(
        utils.isAtLeastMinutesInPast(currentTimestamp, 5),
        false
      );
    });

    it("debe usar 5 minutos por defecto", () => {
      const sixMinutesAgo = Math.floor(Date.now() / 1000) - 360;
      assert.strictEqual(utils.isAtLeastMinutesInPast(sixMinutesAgo), true);
    });
  });

  describe("Constantes GROUP_PARTICIPANT", () => {
    it("debe tener la constante GROUP_PARTICIPANT_ADD", () => {
      assert.strictEqual(utils.GROUP_PARTICIPANT_ADD, 27);
    });

    it("debe tener la constante GROUP_PARTICIPANT_LEAVE", () => {
      assert.strictEqual(utils.GROUP_PARTICIPANT_LEAVE, 32);
    });

    it("debe tener el array isAddOrLeave con los valores correctos", () => {
      assert.deepStrictEqual(utils.isAddOrLeave, [27, 32]);
    });
  });

  describe("findCommandImport", () => {
    it("debe devolver un objeto con type y command", async () => {
      const result = await utils.findCommandImport("menu");

      assert.ok(typeof result === "object");
      assert.ok("type" in result);
      assert.ok("command" in result);
    });

    it("debe devolver cadenas vacías para un comando inexistente", async () => {
      const result = await utils.findCommandImport(
        "comando_que_no_existe_xyz123"
      );

      assert.strictEqual(result.type, "");
      assert.strictEqual(result.command, null);
    });
  });

  describe("readCommandImports", () => {
    it("debe devolver un objeto con los comandos importados", async () => {
      const commands = await utils.readCommandImports();

      assert.ok(typeof commands === "object");
    });

    it("debe tener arrays de comandos para cada tipo", async () => {
      const commands = await utils.readCommandImports();

      for (const type in commands) {
        assert.ok(Array.isArray(commands[type]));
      }
    });
  });
});
