import { delay } from "baileys";
import { PREFIX } from "../../../config.js";

export default {
  name: "enviar-enquete",
  description: "Ejemplo de cómo enviar encuestas/votaciones en grupos",
  commands: ["enviar-enquete", "poll-example", "exemplo-poll"],
  usage: `${PREFIX}enviar-enquete`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendPoll, sendReply, sendReact }) => {
    await sendReact("📊");

    await delay(2000);

    await sendPoll(
      "Encuesta de opción única: ¿Cuál es tu opción preferida?",
      [
        { optionName: "Opción 1" },
        { optionName: "Opción 2" },
        { optionName: "Opción 3" },
      ],
      true
    );

    await delay(2000);

    await sendPoll(
      "Encuesta de múltiple elección: ¿Qué comidas te gustan?",
      [
        { optionName: "Pizza 🍕" },
        { optionName: "Hamburguesa 🍔" },
        { optionName: "Sushi 🍣" },
        { optionName: "Ensalada 🥗" },
        { optionName: "Helado 🍦" },
      ],
      false
    );

    await delay(2000);

    await sendReply(
      "Puedes crear tus propias encuestas fácilmente usando la función sendPoll(title, options, singleChoice)."
    );
  },
};
