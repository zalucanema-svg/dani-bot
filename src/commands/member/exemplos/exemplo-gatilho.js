import { PREFIX } from "../../../config.js";
import { InvalidParameterError } from "../../../errors/index.js";

const TRIGGERS = {
  opcao1: {
    origem: "Botones simples",
    destino: "Opción 1 del ejemplo de botones simples",
  },
  opcao2: {
    origem: "Botones simples",
    destino: "Opción 2 del ejemplo de botones simples",
  },
  respostarapida: {
    origem: "Botones de template",
    destino: "Respuesta rápida del template button",
  },
  interativo1: {
    origem: "Botones interactivos",
    destino: "Botón interactivo 1",
  },
  interativo2: {
    origem: "Botones interactivos",
    destino: "Botón interactivo 2",
  },
  legado1: {
    origem: "Botones heredados",
    destino: "Botón heredado 1",
  },
  legado2: {
    origem: "Botones heredados",
    destino: "Botón heredado 2",
  },
  imagem: {
    origem: "Lista de ejemplos",
    destino: "Item Imagen",
  },
  video: {
    origem: "Lista de ejemplos",
    destino: "Item Vídeo",
  },
  audio: {
    origem: "Lista de ejemplos",
    destino: "Item Audio",
  },
  botoes: {
    origem: "Lista de ejemplos",
    destino: "Item Botones",
  },
  carrossel: {
    origem: "Lista de ejemplos",
    destino: "Item Carrusel",
  },
};

function normalizeTrigger(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export default {
  name: "exemplo-gatilho",
  description: "Muestra qué botón o item de lista activó el comando",
  commands: ["exemplo-gatilho", "gatilho-exemplo"],
  usage: `${PREFIX}exemplo-gatilho <parámetro>`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ fullArgs, prefix, sendReact, sendReply }) => {
    const parametro = fullArgs?.trim() || "";

    if (!parametro) {
      throw new InvalidParameterError(
        `Indica el parámetro. Ejemplo: ${prefix || PREFIX}exemplo-gatilho opcao1`,
      );
    }

    const trigger = TRIGGERS[normalizeTrigger(parametro)];

    await sendReact("🎯");

    if (!trigger) {
      await sendReply(
        "🎯 *Disparador recibido*\n\n" +
          `• Parámetro: \`${parametro}\`\n` +
          "• Estado: no mapeado\n\n" +
          "Este comando recibió el clic correctamente. Ahora puedes asignar este parámetro a la acción deseada.",
      );
      return;
    }

    await sendReply(
      "🎯 *Disparador recibido*\n\n" +
        `• Origen: ${trigger.origem}\n` +
        `• Parámetro: \`${parametro}\`\n` +
        `• Destino: ${trigger.destino}\n\n` +
        "Este es el punto donde colocas la lógica que debe ejecutarse cuando el usuario toca el botón o el item de la lista.",
    );
  },
};
