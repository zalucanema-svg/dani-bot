import { delay } from "baileys";
import { PREFIX } from "../../../config.js";

export default {
  name: "enviar-localizacao",
  description: "Ejemplo de cómo enviar una ubicación",
  commands: ["enviar-localizacao"],
  usage: `${PREFIX}enviar-localizacao`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendReact, sendLocation }) => {
    await sendReact("📍");

    await delay(3000);

    await sendReply("Voy a enviar la ubicación de Praça da Sé - SP.");

    await delay(3000);

    await sendLocation(-23.55052, -46.633308);

    await delay(3000);

    await sendReply("Ahora enviaré desde Nueva York, EE. UU.");

    await delay(3000);

    await sendLocation(40.712776, -74.005974);

    await delay(3000);

    await sendReply(
      "¡Usa la función `sendLocation(latitude, longitude)` para enviar una ubicación!"
    );
  },
};
