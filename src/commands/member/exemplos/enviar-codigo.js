import { delay } from "baileys";
import { PREFIX } from "../../../config.js";

const CODE_SAMPLE = `async function responderComTempo({ sendReply }) {
  const startedAt = Date.now();

  await sendReply("Procesando...");

  return {
    ok: true,
    elapsedMs: Date.now() - startedAt,
  };
}`;

export default {
  name: "enviar-codigo",
  description: "Ejemplo de cómo enviar código con formato de WhatsApp",
  commands: ["enviar-codigo", "codigo"],
  usage: `${PREFIX}enviar-codigo`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendReact }) => {
    await sendReact("💻");

    await delay(2000);

    await sendReply(`*Ejemplo de código formateado:*

\`\`\`
${CODE_SAMPLE}
\`\`\`

En WhatsApp, usa tres comillas invertidas (\`\`\`) para abrir y cerrar bloques de código.`);

    await delay(2000);

    await sendReply(
      "También funciona en línea con una comilla invertida: `const valor = 1;`",
    );
  },
};
