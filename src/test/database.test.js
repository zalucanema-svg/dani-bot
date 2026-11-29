/**
 * Pruebas para database.js
 *
 * @author Dev Gui
 */
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { after, afterEach, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import * as database from "../utils/database.js";
import {
  backupGroupRestrictions,
  restoreGroupRestrictions,
} from "./helpers/groupRestrictions.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const testDatabasePath = path.resolve(__dirname, "..", "..", "database");

function cleanupJsonFile(fileName, backup) {
  const filePath = path.resolve(testDatabasePath, `${fileName}.json`);
  try {
    if (backup !== undefined) {
      fs.writeFileSync(filePath, backup);
    } else {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  } catch (error) {
    console.error(`Failed to cleanup ${fileName}.json:`, error.message);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (deleteError) {
        console.error(
          `Failed to delete ${fileName}.json:`,
          deleteError.message
        );
      }
    }
  }
}

describe("Funciones de la base de datos", () => {
  describe("Grupos de salida", () => {
    const testGroupId = "123456789@g.us";
    let exitGroupsBackup;

    before(() => {
      const exitGroupsPath = path.resolve(testDatabasePath, "exit-groups.json");
      if (fs.existsSync(exitGroupsPath)) {
        exitGroupsBackup = fs.readFileSync(exitGroupsPath, "utf8");
      }
    });

    after(() => {
      cleanupJsonFile("exit-groups", exitGroupsBackup);
    });

    it("debe activar la salida del grupo", () => {
      database.activateExitGroup(testGroupId);
      assert.strictEqual(database.isActiveExitGroup(testGroupId), true);
    });

    it("debe desactivar la salida del grupo", () => {
      database.activateExitGroup(testGroupId);
      database.deactivateExitGroup(testGroupId);
      assert.strictEqual(database.isActiveExitGroup(testGroupId), false);
    });

    it("no debe duplicar el grupo al activarlo dos veces", () => {
      database.activateExitGroup(testGroupId);
      database.activateExitGroup(testGroupId);

      const exitGroupsFile = path.resolve(testDatabasePath, "exit-groups.json");
      const exitGroups = JSON.parse(fs.readFileSync(exitGroupsFile, "utf8"));

      const count = exitGroups.filter((id) => id === testGroupId).length;
      assert.strictEqual(count, 1);
    });
  });

  describe("Grupos de bienvenida", () => {
    const testGroupId = "987654321@g.us";
    let welcomeGroupsBackup;

    before(() => {
      const welcomeGroupsPath = path.resolve(
        testDatabasePath,
        "welcome-groups.json"
      );
      if (fs.existsSync(welcomeGroupsPath)) {
        welcomeGroupsBackup = fs.readFileSync(welcomeGroupsPath, "utf8");
      }
    });

    after(() => {
      cleanupJsonFile("welcome-groups", welcomeGroupsBackup);
    });

    it("debe activar la bienvenida del grupo", () => {
      database.activateWelcomeGroup(testGroupId);
      assert.strictEqual(database.isActiveWelcomeGroup(testGroupId), true);
    });

    it("debe desactivar la bienvenida del grupo", () => {
      database.activateWelcomeGroup(testGroupId);
      database.deactivateWelcomeGroup(testGroupId);
      assert.strictEqual(database.isActiveWelcomeGroup(testGroupId), false);
    });
  });

  describe("Grupos activos", () => {
    const testGroupId = "111222333@g.us";
    let inactiveGroupsBackup;

    before(() => {
      const inactiveGroupsPath = path.resolve(
        testDatabasePath,
        "inactive-groups.json"
      );
      if (fs.existsSync(inactiveGroupsPath)) {
        inactiveGroupsBackup = fs.readFileSync(inactiveGroupsPath, "utf8");
      }
    });

    after(() => {
      cleanupJsonFile("inactive-groups", inactiveGroupsBackup);
    });

    it("debe devolver true para un grupo activo por defecto", () => {
      assert.strictEqual(database.isActiveGroup(testGroupId), true);
    });

    it("debe desactivar un grupo", () => {
      database.deactivateGroup(testGroupId);
      assert.strictEqual(database.isActiveGroup(testGroupId), false);
    });

    it("debe activar un grupo desactivado anteriormente", () => {
      database.deactivateGroup(testGroupId);
      database.activateGroup(testGroupId);
      assert.strictEqual(database.isActiveGroup(testGroupId), true);
    });
  });

  describe("Auto-responder", () => {
    let autoResponderBackup;

    before(() => {
      const autoResponderPath = path.resolve(
        testDatabasePath,
        "auto-responder.json"
      );
      if (fs.existsSync(autoResponderPath)) {
        autoResponderBackup = fs.readFileSync(autoResponderPath, "utf8");
      }
    });

    after(() => {
      cleanupJsonFile("auto-responder", autoResponderBackup);
    });

    it("debe devolver null para una coincidencia inexistente", () => {
      const response = database.getAutoResponderResponse(
        "texto_inexistente_xyz"
      );
      assert.strictEqual(response, null);
    });

    it("debe añadir un elemento al auto-responder", () => {
      const match = "hola_prueba_" + Date.now();
      const answer = "hola prueba";

      const result = database.addAutoResponderItem(match, answer);
      assert.strictEqual(result, true);

      const response = database.getAutoResponderResponse(match);
      assert.strictEqual(response, answer.trim());
    });

    it("no debe añadir un elemento duplicado", () => {
      const match = "duplicado_" + Date.now();
      const answer = "respuesta";

      database.addAutoResponderItem(match, answer);
      const result = database.addAutoResponderItem(match, answer);

      assert.strictEqual(result, false);
    });

    it("debe listar los elementos del auto-responder", () => {
      const items = database.listAutoResponderItems();
      assert.ok(Array.isArray(items));

      if (items.length > 0) {
        assert.ok(items[0].key);
        assert.ok(items[0].match);
        assert.ok(items[0].answer);
      }
    });

    it("debe eliminar un elemento por clave", () => {
      const match = "eliminar_" + Date.now();
      const answer = "prueba";

      database.addAutoResponderItem(match, answer);
      const items = database.listAutoResponderItems();
      const item = items.find((i) => i.match === match);

      if (item) {
        const result = database.removeAutoResponderItemByKey(item.key);
        assert.strictEqual(result, true);
      }
    });

    it("debe devolver false al eliminar una clave inválida", () => {
      const result = database.removeAutoResponderItemByKey(999999);
      assert.strictEqual(result, false);
    });

    it("debe ignorar mayúsculas al buscar", () => {
      const match = "MAYUSCULA_" + Date.now();
      const answer = "respuesta";

      database.addAutoResponderItem(match, answer);

      const response1 = database.getAutoResponderResponse(match.toLowerCase());
      const response2 = database.getAutoResponderResponse(match.toUpperCase());

      assert.strictEqual(response1, answer.trim());
      assert.strictEqual(response2, answer.trim());
    });
  });

  describe("Grupos de auto-responder", () => {
    const testGroupId = "444555666@g.us";
    let autoResponderGroupsBackup;

    before(() => {
      const autoResponderGroupsPath = path.resolve(
        testDatabasePath,
        "auto-responder-groups.json"
      );
      if (fs.existsSync(autoResponderGroupsPath)) {
        autoResponderGroupsBackup = fs.readFileSync(
          autoResponderGroupsPath,
          "utf8"
        );
      }
    });

    after(() => {
      cleanupJsonFile("auto-responder-groups", autoResponderGroupsBackup);
    });

    it("debe activar el auto-responder en un grupo", () => {
      database.activateAutoResponderGroup(testGroupId);
      assert.strictEqual(
        database.isActiveAutoResponderGroup(testGroupId),
        true
      );
    });

    it("debe desactivar el auto-responder en un grupo", () => {
      database.activateAutoResponderGroup(testGroupId);
      database.deactivateAutoResponderGroup(testGroupId);
      assert.strictEqual(
        database.isActiveAutoResponderGroup(testGroupId),
        false
      );
    });
  });

  describe("Grupos anti-link", () => {
    const testGroupId = "777888999@g.us";
    let antiLinkGroupsBackup;

    before(() => {
      const antiLinkGroupsPath = path.resolve(
        testDatabasePath,
        "anti-link-groups.json"
      );
      if (fs.existsSync(antiLinkGroupsPath)) {
        antiLinkGroupsBackup = fs.readFileSync(antiLinkGroupsPath, "utf8");
      }
    });

    after(() => {
      cleanupJsonFile("anti-link-groups", antiLinkGroupsBackup);
    });

    it("debe activar anti-link en un grupo", () => {
      database.activateAntiLinkGroup(testGroupId);
      assert.strictEqual(database.isActiveAntiLinkGroup(testGroupId), true);
    });

    it("debe desactivar anti-link en un grupo", () => {
      database.activateAntiLinkGroup(testGroupId);
      database.deactivateAntiLinkGroup(testGroupId);
      assert.strictEqual(database.isActiveAntiLinkGroup(testGroupId), false);
    });
  });

  describe("Miembros silenciados", () => {
    const testGroupId = "101010101@g.us";
    const testMemberId = "5511999999999@s.whatsapp.net";
    let mutedBackup;

    before(() => {
      const mutedPath = path.resolve(testDatabasePath, "muted.json");
      if (fs.existsSync(mutedPath)) {
        mutedBackup = fs.readFileSync(mutedPath, "utf8");
      }
    });

    after(() => {
      cleanupJsonFile("muted", mutedBackup);
    });

    it("debe silenciar a un miembro", () => {
      database.muteMember(testGroupId, testMemberId);
      assert.strictEqual(
        database.checkIfMemberIsMuted(testGroupId, testMemberId),
        true
      );
    });

    it("debe quitar el silencio a un miembro", () => {
      database.muteMember(testGroupId, testMemberId);
      database.unmuteMember(testGroupId, testMemberId);
      assert.strictEqual(
        database.checkIfMemberIsMuted(testGroupId, testMemberId),
        false
      );
    });

    it("debe devolver false para un miembro no silenciado", () => {
      const result = database.checkIfMemberIsMuted(
        testGroupId,
        "9999999999@s.whatsapp.net"
      );
      assert.strictEqual(result, false);
    });

    it("no debe duplicar un miembro silenciado", () => {
      database.muteMember(testGroupId, testMemberId);
      database.muteMember(testGroupId, testMemberId);

      const mutedFile = path.resolve(testDatabasePath, "muted.json");
      const mutedData = JSON.parse(fs.readFileSync(mutedFile, "utf8"));

      const count =
        mutedData[testGroupId]?.filter((id) => id === testMemberId).length || 0;
      assert.strictEqual(count, 1);
    });
  });

  describe("Solo administradores", () => {
    const testGroupId = "202020202@g.us";
    let onlyAdminsBackup;

    before(() => {
      const onlyAdminsPath = path.resolve(testDatabasePath, "only-admins.json");
      if (fs.existsSync(onlyAdminsPath)) {
        onlyAdminsBackup = fs.readFileSync(onlyAdminsPath, "utf8");
      }
    });

    after(() => {
      cleanupJsonFile("only-admins", onlyAdminsBackup);
    });

    it("debe activar el modo only-admins", () => {
      database.activateOnlyAdmins(testGroupId);
      assert.strictEqual(database.isActiveOnlyAdmins(testGroupId), true);
    });

    it("debe desactivar el modo only-admins", () => {
      database.activateOnlyAdmins(testGroupId);
      database.deactivateOnlyAdmins(testGroupId);
      assert.strictEqual(database.isActiveOnlyAdmins(testGroupId), false);
    });
  });

  describe("Gestión de prefijos", () => {
    const testGroupId = "303030303@g.us";
    const customPrefix = "!";
    let prefixGroupsBackup;

    before(() => {
      const prefixGroupsPath = path.resolve(
        testDatabasePath,
        "prefix-groups.json"
      );
      if (fs.existsSync(prefixGroupsPath)) {
        prefixGroupsBackup = fs.readFileSync(prefixGroupsPath, "utf8");
      }
    });

    after(() => {
      cleanupJsonFile("prefix-groups", prefixGroupsBackup);
    });

    it("debe establecer un prefijo personalizado", () => {
      database.setPrefix(testGroupId, customPrefix);
      const prefix = database.getPrefix(testGroupId);
      assert.strictEqual(prefix, customPrefix);
    });

    it("debe devolver el prefijo por defecto para un grupo sin personalización", () => {
      const prefix = database.getPrefix("grupo_inexistente@g.us");
      assert.ok(prefix);
    });
  });

  describe("Gestión de configuración", () => {
    let configBackup;

    before(() => {
      const configPath = path.resolve(testDatabasePath, "config.json");
      if (fs.existsSync(configPath)) {
        configBackup = fs.readFileSync(configPath, "utf8");
      }
    });

    after(() => {
      cleanupJsonFile("config", configBackup);
    });

    it("debe establecer y obtener la API Key de YOSOYYO", () => {
      const testToken = "test_token_" + Date.now();
      database.setYosoyyoApiToken(testToken);
      const token = database.getYosoyyoApiToken();
      assert.strictEqual(token, testToken);
    });
  });

  describe("Restricciones de grupo", () => {
    const testGroupId = "404040404@g.us";
    const testRestriction = "sticker";
    let groupRestrictionsBackup;

    before(() => {
      groupRestrictionsBackup = backupGroupRestrictions();
    });

    afterEach(() => {
      restoreGroupRestrictions(groupRestrictionsBackup);
    });

    after(() => {
      restoreGroupRestrictions(groupRestrictionsBackup);
    });

    it("debe leer las restricciones del grupo", () => {
      const restrictions = database.readGroupRestrictions();
      assert.ok(typeof restrictions === "object");
    });

    it("debe guardar las restricciones del grupo", () => {
      const restrictions = { [testGroupId]: { [testRestriction]: true } };
      database.saveGroupRestrictions(restrictions);

      const saved = database.readGroupRestrictions();
      assert.strictEqual(saved[testGroupId]?.[testRestriction], true);
    });

    it("debe comprobar si una restricción está activa", () => {
      database.updateIsActiveGroupRestriction(
        testGroupId,
        testRestriction,
        true
      );
      const isActive = database.isActiveGroupRestriction(
        testGroupId,
        testRestriction
      );
      assert.strictEqual(isActive, true);
    });

    it("debe actualizar una restricción", () => {
      database.updateIsActiveGroupRestriction(
        testGroupId,
        testRestriction,
        false
      );
      const isActive = database.isActiveGroupRestriction(
        testGroupId,
        testRestriction
      );
      assert.strictEqual(isActive, false);
    });

    it("debe devolver false para una restricción inexistente", () => {
      const isActive = database.isActiveGroupRestriction(
        "grupo_inexistente@g.us",
        "video"
      );
      assert.strictEqual(isActive, false);
    });
  });

  describe("Tipos de mensaje restringidos", () => {
    let restrictedMessagesBackup;

    before(() => {
      const restrictedMessagesPath = path.resolve(
        testDatabasePath,
        "restricted-messages.json"
      );
      if (fs.existsSync(restrictedMessagesPath)) {
        restrictedMessagesBackup = fs.readFileSync(
          restrictedMessagesPath,
          "utf8"
        );
      }
    });

    after(() => {
      cleanupJsonFile("restricted-messages", restrictedMessagesBackup);
    });

    it("debe leer los tipos de mensaje restringidos", () => {
      const types = database.readRestrictedMessageTypes();

      assert.ok(typeof types === "object");
      assert.ok(types.sticker);
      assert.ok(types.video);
      assert.ok(types.image);
      assert.ok(types.audio);
    });

    it("debe devolver la estructura correcta", () => {
      const types = database.readRestrictedMessageTypes();

      assert.strictEqual(types.sticker, "stickerMessage");
      assert.strictEqual(types.video, "videoMessage");
      assert.strictEqual(types.image, "imageMessage");
    });
  });
});
