import { delay } from "baileys";
import { PREFIX } from "../../../config.js";

export default {
  name: "enviar-contato",
  description: "Ejemplo de cómo enviar un contacto",
  commands: ["enviar-contato"],
  usage: `${PREFIX}enviar-contato`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendReact, sendContact }) => {
    await sendReact("📲");

    await delay(3000);

    await sendReply("Voy a enviar el contacto de mi creador.");

    await delay(3000);

    await sendContact("+55 11 99612-2056", "Dev Gui");

    await delay(3000);

    await sendReply(
      "¡Usa la función `sendContact('+55 99 99999-9999', 'Nombre del contacto')` para enviar un contacto!"
    );
  },
};
