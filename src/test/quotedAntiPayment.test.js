import assert from "node:assert";
import { beforeEach, describe, it } from "node:test";
import { messageHandler } from "../middlewares/messageHandler.js";
import { useGroupRestrictionsCleanup } from "./helpers/groupRestrictions.js";
import {
  __clearEnvelopeRegistry,
  recordMessageEnvelope,
} from "../utils/messageEnvelopeRegistry.js";
import { __clearPaymentDefenseState } from "../utils/paymentDefenseState.js";
import { getQuotedPaymentContext } from "../utils/paymentMessage.js";
import * as database from "../utils/database.js";

const remoteJid = "quoted-anti-payment-test@g.us";
const quoterLid = "111111111@lid";
const authorLid = "222222222@lid";
const originalStanzaId = "ORIGINAL_PAYMENT_ID";

function buildQuotedPaymentWebMessage() {
  return {
    key: {
      remoteJid,
      fromMe: false,
      id: "reply-message-id",
      participant: quoterLid,
    },
    message: {
      extendedTextMessage: {
        text: "mira a ese estafador",
        contextInfo: {
          participant: authorLid,
          stanzaId: originalStanzaId,
          quotedMessage: {
            requestPaymentMessage: { currencyCodeIso4217: "BRL" },
          },
        },
      },
    },
  };
}

// Simula que el bot recibió y LEYÓ el mensaje ORIGINAL de pago. Solo un
// mensaje reconocido como pago corrobora la marca.
function recordOriginalPayment(participant = authorLid, id = originalStanzaId) {
  recordMessageEnvelope(
    {
      key: { remoteJid, id, participant },
      message: { requestPaymentMessage: { currencyCodeIso4217: "BRL" } },
    },
    true,
  );
}

// Simula un mensaje que el bot NO pudo descifrar. No corrobora nada.
function recordUnreadableOriginal(
  participant = authorLid,
  id = originalStanzaId,
) {
  recordMessageEnvelope(
    { key: { remoteJid, id, participant }, message: null },
    false,
  );
}

function createSocket(calls, participants) {
  return {
    groupMetadata: async () => ({ owner: "owner@lid", participants }),
    groupSettingUpdate: async (...args) => {
      calls.push(["groupSettingUpdate", ...args]);
    },
    groupParticipantsUpdate: async (...args) => {
      calls.push(["groupParticipantsUpdate", ...args]);
    },
    sendMessage: async (...args) => {
      calls.push(["sendMessage", ...args]);
    },
    relayMessage: async (...args) => {
      calls.push(["relayMessage", ...args]);
    },
  };
}

const removeCalls = (calls) =>
  calls.filter(
    (call) => call[0] === "groupParticipantsUpdate" && call[3] === "remove",
  );

describe("Anti-pago con cita", () => {
  useGroupRestrictionsCleanup(() => {
    database.updateIsActiveGroupRestriction(remoteJid, "anti-payment", true);
  });

  beforeEach(() => {
    __clearEnvelopeRegistry();
    __clearPaymentDefenseState();
  });

  it("debe leer al autor original de un pago citado", () => {
    const quoted = getQuotedPaymentContext(buildQuotedPaymentWebMessage());

    assert.ok(quoted);
    assert.strictEqual(quoted.participant, authorLid);
    assert.strictEqual(quoted.stanzaId, originalStanzaId);
  });

  it("debe devolver null cuando el mensaje citado no es un pago", () => {
    const webMessage = {
      message: {
        extendedTextMessage: {
          text: "oi",
          contextInfo: {
            participant: authorLid,
            stanzaId: "x",
            quotedMessage: { conversation: "mensaje normal" },
          },
        },
      },
    };

    assert.strictEqual(getQuotedPaymentContext(webMessage), null);
  });

  it("debe expulsar al autor original y eliminar el mensaje de pago citado", async () => {
    const calls = [];
    recordOriginalPayment();
    const socket = createSocket(calls, [
      { id: quoterLid, admin: null },
      { id: authorLid, admin: null },
    ]);

    await messageHandler(socket, buildQuotedPaymentWebMessage());

    const removes = removeCalls(calls);
    assert.strictEqual(removes.length, 1);
    assert.deepStrictEqual(removes[0], [
      "groupParticipantsUpdate",
      remoteJid,
      [authorLid],
      "remove",
    ]);

    const deletedOriginal = calls.find(
      (call) =>
        call[0] === "sendMessage" &&
        call[2]?.delete?.id === originalStanzaId &&
        call[2]?.delete?.participant === authorLid,
    );
    assert.ok(deletedOriginal, "debe borrar el mensaje original de pago");
  });

  it("NO debe expulsar al autor original cuando es administrador del grupo", async () => {
    const calls = [];
    recordOriginalPayment();
    const socket = createSocket(calls, [
      { id: quoterLid, admin: null },
      { id: authorLid, admin: "admin" },
    ]);

    await messageHandler(socket, buildQuotedPaymentWebMessage());

    assert.strictEqual(removeCalls(calls).length, 0);
  });

  it("NO debe expulsar cuando el autor original no está en el grupo (cita falsificada)", async () => {
    const calls = [];
    recordOriginalPayment();
    const socket = createSocket(calls, [{ id: quoterLid, admin: null }]);

    await messageHandler(socket, buildQuotedPaymentWebMessage());

    assert.strictEqual(removeCalls(calls).length, 0);
  });

  it("NO debe expulsar cuando la cita no está corroborada (el bot nunca vio el original)", async () => {
    const calls = [];
    // Deliberadamente NO registramos el sobre original.
    const socket = createSocket(calls, [
      { id: quoterLid, admin: null },
      { id: authorLid, admin: null },
    ]);

    await messageHandler(socket, buildQuotedPaymentWebMessage());

    assert.strictEqual(removeCalls(calls).length, 0);
  });

  it("NO debe expulsar cuando el mensaje original nunca se descifró", async () => {
    const calls = [];
    // El bot recibió el sobre, pero nunca leyó el contenido. Sin lectura confirmada
    // no hay forma de distinguir un cobro oculto de un fallo de sesión: no sanciona.
    recordUnreadableOriginal();
    const socket = createSocket(calls, [
      { id: quoterLid, admin: null },
      { id: authorLid, admin: null },
    ]);

    await messageHandler(socket, buildQuotedPaymentWebMessage());

    assert.strictEqual(removeCalls(calls).length, 0);
  });

  it("NO debe expulsar cuando la cita está contradicha (autor falsificado)", async () => {
    const calls = [];
    // El id original existe, pero era de OTRO autor: la marca señala al autor equivocado.
    recordOriginalPayment("999999999@lid");
    const socket = createSocket(calls, [
      { id: quoterLid, admin: null },
      { id: authorLid, admin: null },
    ]);

    await messageHandler(socket, buildQuotedPaymentWebMessage());

    assert.strictEqual(removeCalls(calls).length, 0);
  });

  // ── Garantía central: los inocentes NUNCA son expulsados ──
  // Los mensajes normales y los stickers no pueden provocar una expulsión.

  it("NUNCA debe eliminar a nadie por un mensaje de texto simple", async () => {
    const calls = [];
    const webMessage = {
      key: { remoteJid, fromMe: false, id: "text-id", participant: quoterLid },
      message: { conversation: "hola a todos, ¿cómo están?" },
    };
    const socket = createSocket(calls, [{ id: quoterLid, admin: null }]);

    await messageHandler(socket, webMessage);

    assert.strictEqual(removeCalls(calls).length, 0);
  });

  it("NUNCA debe eliminar a nadie por un mensaje de sticker", async () => {
    const calls = [];
    const webMessage = {
      key: {
        remoteJid,
        fromMe: false,
        id: "sticker-id",
        participant: quoterLid,
      },
      message: { stickerMessage: { mimetype: "image/webp" } },
    };
    const socket = createSocket(calls, [{ id: quoterLid, admin: null }]);

    await messageHandler(socket, webMessage);

    assert.strictEqual(removeCalls(calls).length, 0);
  });

  it("NUNCA debe eliminar a nadie cuando un miembro cita un mensaje normal o un sticker", async () => {
    const quotingSticker = {
      key: { remoteJid, fromMe: false, id: "reply-id", participant: quoterLid },
      message: {
        extendedTextMessage: {
          text: "qué sticker tan bonito",
          contextInfo: {
            participant: authorLid,
            stanzaId: "STICKER_ID",
            quotedMessage: { stickerMessage: { mimetype: "image/webp" } },
          },
        },
      },
    };

    const calls = [];
    // Incluso con el id citado registrado (como sticker legible), no sucede nada.
    recordMessageEnvelope(
      {
        key: { remoteJid, id: "STICKER_ID", participant: authorLid },
        message: { stickerMessage: { mimetype: "image/webp" } },
      },
      false,
    );
    const socket = createSocket(calls, [
      { id: quoterLid, admin: null },
      { id: authorLid, admin: null },
    ]);

    await messageHandler(socket, quotingSticker);

    assert.strictEqual(removeCalls(calls).length, 0);
  });
});
