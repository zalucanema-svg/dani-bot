import { delay } from "baileys";
import { PREFIX } from "../../../config.js";

export default {
  name: "enviar-carrossel",
  description: "Ejemplo de cómo enviar mensajes en formato carrusel (cards)",
  commands: ["enviar-carrossel"],
  usage: `${PREFIX}enviar-carrossel`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ socket, remoteJid, sendReply, sendReact }) => {
    await sendReact("🎠");

    await delay(2000);

    await sendReply(`Voy a enviar un ejemplo de mensaje en carrusel (cards)
   
⚠️ ¡Atención: no funciona en WhatsApp Business!`);

    await delay(3000);

    await socket.sendMessage(remoteJid, {
      text: "🎨 Galería de ejemplos",
      footer: "Desliza para ver todos los cards →",
      cards: [
        {
          title: "🖼️ Card 1: Imagen de ejemplo",
          image: {
            url: "https://api.spiderx.com.br/storage/samples/sample-image.jpg",
          },
          caption: "Esta es la primera imagen del carrusel",
        },
        {
          title: "📸 Card 2: Otra imagen",
          image: {
            url: "https://api.spiderx.com.br/assets/images/logo.png",
          },
          caption: "Segunda imagen con descripción diferente",
        },
        {
          title: "🎭 Card 3: Tercera opción",
          image: {
            url: "https://api.spiderx.com.br/storage/samples/sample-image.jpg",
          },
          caption: "Otro ejemplo de card en el carrusel",
        },
      ],
      viewOnce: true,
    });

    await delay(3000);

    await sendReply(`📋 *Cómo usar mensajes carrusel:*

\`\`\`
await socket.sendMessage(remoteJid, {
  text: 'Título principal',
  footer: 'Pie de página del mensaje',
  cards: [
    {
      title: 'Título del card',
      image: { url: 'URL de la imagen' },
      caption: 'Descripción del card'
    }
  ],
  viewOnce: true
});
\`\`\`

💡 *Consejos:*
• Puedes añadir todos los cards que quieras
• \`viewOnce: true\` es obligatorio
• Cada card necesita \`title\`, \`image\` y \`caption\`
⚠️ Importante: ¡la baileys de Takeshi fue modificada para soportar mensajes en carrusel!`);
  },
};
