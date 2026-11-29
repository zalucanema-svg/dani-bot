import { delay } from "baileys";
import { PREFIX } from "../../../config.js";

export default {
  name: "enviar-mensagem-editada",
  description: "Ejemplo de cómo enviar un mensaje editado",
  commands: ["enviar-mensagem-editada"],
  usage: `${PREFIX}enviar-mensagem-editada`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    sendReact,
    sendReply,
    sendText,
    sendEditedReply,
    sendEditedText,
  }) => {
    await sendReact("✏️");

    await delay(3000);

    await sendReply(
      "Voy a demostrar cómo enviar un mensaje de texto y luego editarlo.",
    );

    await delay(3000);

    const messageTextResponse = await sendText("Este es el mensaje original.");

    await delay(3000);

    await sendEditedText("Este es el mensaje editado. ✅", messageTextResponse);

    await delay(3000);

    await sendReply(
      "Ahora voy a enviar un mensaje de texto citando el tuyo y editarlo.",
    );

    await delay(3000);

    const messageEditedResponse = await sendReply(
      "Este es el mensaje original.",
    );

    await delay(3000);

    await sendEditedReply(
      "Este es el mensaje editado. ✅",
      messageEditedResponse,
    );

    await delay(3000);

    await sendReply(
      `*Ejemplo práctico*
      
\`\`\`
const messageTextResponse = await sendText("Este es el mensaje original.");

await sendEditedText("Este es el mensaje editado. ✅", messageTextResponse);
\`\`\`
`,
    );
  },
};
