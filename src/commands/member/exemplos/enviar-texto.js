import { delay } from "baileys";
import { PREFIX } from "../../../config.js";

export default {
  name: "enviar-texto",
  description:
    "Ejemplo de cómo enviar mensajes de texto simples y con menciones",
  commands: ["enviar-texto"],
  usage: `${PREFIX}enviar-texto`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendText, sendReact, userLid }) => {
    await sendReact("💬");

    await delay(3000);

    await sendReply("Voy a demostrar diferentes formas de enviar texto");

    await delay(3000);

    await sendText("Este es un mensaje de texto simple usando sendText");

    await delay(3000);

    await sendText(
      `¡Hola! Este mensaje te menciona: @${userLid.split("@")[0]}`,
      [userLid]
    );

    await delay(3000);

    await sendReply("Esta es una respuesta usando sendReply");

    await delay(3000);

    await sendText(
      "¡Puedes usar *negrita*, _cursiva_, ~tachado~ y ```código``` en el texto!"
    );

    await delay(3000);

    await sendText(
      "📝 *Diferencias entre las funciones:*\n\n" +
        "• `sendText()` - Envía texto simple, con opción de mencionar usuarios\n" +
        "• `sendReply()` - Envía texto como respuesta al mensaje actual\n\n" +
        "¡Ambas admiten formato de WhatsApp!"
    );
  },
};
