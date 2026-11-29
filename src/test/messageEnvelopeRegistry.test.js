import assert from "node:assert";
import { beforeEach, describe, it } from "node:test";
import {
  __clearEnvelopeRegistry,
  recordMessageEnvelope,
  verifyQuotedAuthor,
} from "../utils/messageEnvelopeRegistry.js";

const groupJid = "envelope-registry-test@g.us";
const stanzaId = "ORIGINAL_PAYMENT_ID";
const authorLid = "555000111@lid";
const authorAlt = "5511999999999@s.whatsapp.net";

describe("Registro de sobres de mensajes", () => {
  beforeEach(() => {
    __clearEnvelopeRegistry();
  });

  it("corrobora una cita que coincide con el participant registrado", () => {
    recordMessageEnvelope(
      { key: { remoteJid: groupJid, id: stanzaId, participant: authorLid }, message: null },
      true,
    );

    assert.deepStrictEqual(
      verifyQuotedAuthor({ groupJid, stanzaId, participant: authorLid }),
      { corroborated: true, contradicted: false },
    );
  });

  it("corrobora una cita que coincide con el participantAlt registrado", () => {
    recordMessageEnvelope(
      {
        key: {
          remoteJid: groupJid,
          id: stanzaId,
          participant: authorLid,
          participantAlt: authorAlt,
        },
        message: null,
      },
      true,
    );

    // La marca señala la forma alternativa del autor; aun así corrobora.
    assert.deepStrictEqual(
      verifyQuotedAuthor({ groupJid, stanzaId, participant: authorAlt }),
      { corroborated: true, contradicted: false },
    );
  });

  it("no corrobora un mensaje que el bot no pudo descifrar", () => {
    // Sobre recibido, contenido nunca leído: no es un pago confirmado, por lo que
    // no corrobora. Tampoco es una falsificación, por lo que no contradice.
    recordMessageEnvelope(
      {
        key: { remoteJid: groupJid, id: stanzaId, participant: authorLid },
        message: null,
      },
      false,
    );

    assert.deepStrictEqual(
      verifyQuotedAuthor({ groupJid, stanzaId, participant: authorLid }),
      { corroborated: false, contradicted: false },
    );
  });

  it("marca una cita falsificada cuando el autor no coincide con ninguna forma", () => {
    recordMessageEnvelope(
      {
        key: {
          remoteJid: groupJid,
          id: stanzaId,
          participant: authorLid,
          participantAlt: authorAlt,
        },
        message: null,
      },
      true,
    );

    assert.deepStrictEqual(
      verifyQuotedAuthor({ groupJid, stanzaId, participant: "999@lid" }),
      { corroborated: false, contradicted: true },
    );
  });
});
