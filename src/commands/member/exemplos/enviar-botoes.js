import { delay } from "baileys";
import { PREFIX } from "../../../config.js";

export default {
  name: "enviar-botoes",
  description: "Ejemplo de cómo enviar mensajes con botones",
  commands: ["enviar-botoes", "enviar-botao", "botoes-exemplo"],
  usage: `${PREFIX}enviar-botoes`,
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
    await sendReact("🔘");

    const triggerCommand = (parametro) =>
      `${prefix || PREFIX}exemplo-gatilho ${parametro}`;

    await delay(2000);

    await sendReply(`Voy a enviar ejemplos de mensajes con botones
      
⚠️ ¡Atención: no funciona en WhatsApp Business!`);

    await delay(3000);

    await socket.sendMessage(remoteJid, {
      text: "Ejemplo con botones simples",
      footer: "Botones simples",
      buttons: [
        {
          buttonId: triggerCommand("opcao1"),
          buttonText: { displayText: "Opción 1" },
        },
        {
          buttonId: triggerCommand("opcao2"),
          buttonText: { displayText: "Opción 2" },
        },
      ],
      viewOnce: true,
    });

    await delay(3000);

    await socket.sendMessage(remoteJid, {
      text: "Ejemplo con botones interactivos",
      footer: "Respuesta rápida, enlace, llamada y copia",
      interactiveButtons: [
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "Respuesta rápida",
            id: triggerCommand("resposta-rapida"),
          }),
        },
        {
          name: "cta_url",
          buttonParamsJson: JSON.stringify({
            display_text: "Abrir sitio web",
            url: "https://github.com/guiireal",
          }),
        },
        {
          name: "cta_call",
          buttonParamsJson: JSON.stringify({
            display_text: "Llamar",
            phone_number: "+5511999999999",
          }),
        },
        {
          name: "cta_copy",
          buttonParamsJson: JSON.stringify({
            display_text: "Copiar código",
            copy_code: "TAKESHI2026",
          }),
        },
      ],
      viewOnce: true,
    });

    await delay(3000);

    await socket.sendMessage(remoteJid, {
      text: "Ejemplo con botones heredados",
      footer: "Compatibilidad con buttonsMessage antiguo",
      buttons: [
        {
          buttonId: triggerCommand("legado1"),
          buttonText: { displayText: "Legado 1" },
        },
        {
          buttonId: triggerCommand("legado2"),
          buttonText: { displayText: "Legado 2" },
        },
      ],
      useLegacyButtons: true,
    });

    await delay(3000);

    await sendReply(`📋 *Cómo usar mensajes con botones:*

\`\`\`
await socket.sendMessage(remoteJid, {
  text: 'Elige una opción',
  footer: 'Pie de página',
  interactiveButtons: [
    {
      name: 'cta_url',
      buttonParamsJson: JSON.stringify({
        display_text: 'Abrir sitio web',
        url: 'https://github.com/guiireal'
      })
    }
  ],
  viewOnce: true
});
\`\`\`

💡 *Consejos:*
• \`buttons\` crea botones simples usando native flow por defecto
• \`useLegacyButtons: true\` fuerza el formato antiguo \`buttonsMessage\`
• \`interactiveButtons\` acepta \`quick_reply\`, \`cta_url\`, \`cta_call\`, \`cta_copy\`, \`single_select\`, entre otros
• \`templateButtons\` ya no se renderiza por WhatsApp en números normales, usa \`interactiveButtons\`
⚠️ Importante: ¡la baileys de Takeshi fue modificada para soportar estos formatos!`);
  },
};
