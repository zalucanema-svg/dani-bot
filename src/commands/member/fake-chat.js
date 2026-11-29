/**
 * Desenvolvido por: Mkg
 * Refatorado por: Dev Gui
 *
 * @author Dev Gui
 */
import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";

export default {
  name: "fake-chat",
  description: "💬 Crea una cita falsa mencionando a un usuario.",
  commands: ["fake-chat", "fq", "fake-quote", "f-quote", "fk"],
  usage: `${PREFIX}fake-chat @usuario / texto citado / mensaje que será enviado`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, socket, args }) => {
    if (args.length !== 3) {
      throw new InvalidParameterError(
        `❌ Uso incorrecto del comando.\n\n📌 Ejemplo: ${PREFIX}fake-chat @usuario / texto citado / mensaje que será enviado\n\n🐱👾 Recuerda separar correctamente las tres partes usando "/".`
      );
    }

    const quotedText = args[1];
    const responseText = args[2];

    const mentionedLid = args[0]
      ? `${args[0].replace(/[^0-9]/g, "")}@lid`
      : null;

    if (quotedText.length < 2) {
      throw new InvalidParameterError(
        "⚠️ El texto citado debe tener al menos 2 caracteres.\n\n📝 Escribe un texto un poco más largo para poder crear la cita correctamente."
      );
    }

    if (responseText.length < 2) {
      throw new InvalidParameterError(
        "⚠️ El mensaje de respuesta debe tener al menos 2 caracteres.\n\n💬 Escribe un mensaje un poco más largo para poder enviarlo correctamente."
      );
    }

    const fakeQuoted = {
      key: {
        fromMe: false,
        participant: mentionedLid,
        remoteJid,
      },
      message: {
        extendedTextMessage: {
          text: quotedText,
          contextInfo: {
            mentionedJid: [mentionedLid],
          },
        },
      },
    };

    await socket.sendMessage(
      remoteJid,
      { text: responseText },
      { quoted: fakeQuoted }
    );
  },
};