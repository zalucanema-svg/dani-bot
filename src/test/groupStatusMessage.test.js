import assert from "node:assert";
import { describe, it } from "node:test";
import { hasGroupStatusMessage } from "../utils/groupStatusMessage.js";

describe("Detección de mensajes de estado del grupo", () => {
  it("debe detectar groupStatusMentionMessage", () => {
    const webMessage = {
      message: {
        groupStatusMentionMessage: {
          message: {
            conversation: "estado del grupo",
          },
        },
      },
    };

    assert.strictEqual(hasGroupStatusMessage(webMessage), true);
  });

  it("debe detectar groupStatusMessage", () => {
    const webMessage = {
      message: {
        groupStatusMessage: {
          message: {
            conversation: "estado del grupo",
          },
        },
      },
    };

    assert.strictEqual(hasGroupStatusMessage(webMessage), true);
  });

  it("debe detectar groupStatusMessageV2", () => {
    const webMessage = {
      message: {
        groupStatusMessageV2: {
          message: {
            conversation: "estado del grupo",
          },
        },
      },
    };

    assert.strictEqual(hasGroupStatusMessage(webMessage), true);
  });

  it("debe detectar contextInfo.isGroupStatus en multimedia encapsulado", () => {
    const webMessage = {
      message: {
        ephemeralMessage: {
          message: {
            imageMessage: {
              contextInfo: {
                isGroupStatus: 1,
              },
            },
          },
        },
      },
    };

    assert.strictEqual(hasGroupStatusMessage(webMessage), true);
  });

  it("debe detectar la atribución de estado del grupo", () => {
    const webMessage = {
      message: {
        extendedTextMessage: {
          text: "status",
          contextInfo: {
            statusAttributions: [
              {
                groupStatus: {
                  authorJid: "123456789@lid",
                },
              },
            ],
          },
        },
      },
    };

    assert.strictEqual(hasGroupStatusMessage(webMessage), true);
  });

  it("debe ignorar las marcas de estado del grupo dentro de quotedMessage", () => {
    const webMessage = {
      message: {
        extendedTextMessage: {
          text: "respuesta normal",
          contextInfo: {
            quotedMessage: {
              imageMessage: {
                contextInfo: {
                  isGroupStatus: true,
                },
              },
            },
          },
        },
      },
    };

    assert.strictEqual(hasGroupStatusMessage(webMessage), false);
  });

  it("no debe tratar statusMentionMessage por sí solo como estado del grupo", () => {
    const webMessage = {
      message: {
        statusMentionMessage: {
          message: {
            conversation: "estado normal",
          },
        },
      },
    };

    assert.strictEqual(hasGroupStatusMessage(webMessage), false);
  });

  it("no debe entrar en bucle con objetos cíclicos ni escanear cargas binarias", () => {
    const message = {
      extendedTextMessage: {
        text: "mensaje normal",
      },
      binary: Buffer.from("status"),
    };

    message.self = message;

    assert.strictEqual(hasGroupStatusMessage({ message }), false);
  });
});
