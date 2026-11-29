import { delay } from "baileys";
import { PREFIX } from "../../../config.js";

export default {
  name: "enviar-lista",
  description: "Ejemplo de cómo enviar mensajes en formato de lista",
  commands: ["enviar-lista", "lista-exemplo", "enviar-list"],
  usage: `${PREFIX}enviar-lista`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    socket,
    remoteJid,
    sendReply,
    sendReact,
    prefix,
  }) => {
    await sendReact("📋");

    const triggerCommand = (parametro) =>
      `${prefix || PREFIX}exemplo-gatilho ${parametro}`;

    await delay(2000);

    await sendReply(`Voy a enviar un ejemplo de mensaje en lista
      
⚠️ ¡Atención: no funciona en WhatsApp Business!`);

    await delay(3000);

    await socket.sendMessage(remoteJid, {
      text: "Elige una categoría para ver ejemplos",
      title: "Menú de ejemplos",
      footer: "Lista de opciones",
      buttonText: "Abrir lista",
      sections: [
        {
          title: "Multimedia",
          rows: [
            {
              title: "Imagen",
              description: "Ejemplos de envío de imágenes",
              rowId: triggerCommand("imagem"),
            },
            {
              title: "Vídeo",
              description: "Ejemplos de envío de vídeos",
              rowId: triggerCommand("video"),
            },
            {
              title: "Audio",
              description: "Ejemplos de envío de audios",
              rowId: triggerCommand("audio"),
            },
          ],
        },
        {
          title: "Interacción",
          rows: [
            {
              title: "Botones",
              description: "Ejemplos con botones",
              rowId: triggerCommand("botoes"),
            },
            {
              title: "Carrusel",
              description: "Ejemplos en formato de cards",
              rowId: triggerCommand("carrossel"),
            },
          ],
        },
      ],
      viewOnce: true,
    });

    await delay(3000);

    await sendReply(`📋 *Cómo usar mensajes en lista:*

\`\`\`
await socket.sendMessage(remoteJid, {
  text: 'Descripción de la lista',
  title: 'Título de la lista',
  footer: 'Pie de página',
  buttonText: 'Abrir lista',
  viewOnce: true,
  sections: [
    {
      title: 'Sección',
      rows: [
        {
          title: 'Opción 1',
          description: 'Descripción de la opción',
          rowId: '${prefix || PREFIX}exemplo-gatilho imagem'
        }
      ]
    }
  ]
});
\`\`\`

💡 *Consejos:*
• \`buttonText\` es obligatorio para abrir la lista
• \`sections\` crea una lista usando native flow por defecto
• \`useLegacyList: true\` fuerza el formato antiguo \`listMessage\`
• Cada sección puede tener varias filas
• Usa \`rowId\` para identificar la opción elegida
⚠️ Importante: ¡la baileys de Takeshi fue modificada para soportar listas!`);
  },
};
