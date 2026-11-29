import { PREFIX } from "../../../config.js";

export default {
  name: "exemplos-de-mensagens",
  description:
    "Lista todos los ejemplos disponibles de envío de mensajes para desarrolladores",
  commands: [
    "exemplos-de-mensagens",
    "exemplos",
    "help-exemplos",
    "exemplo-de-mensagem",
    "exemplo-de-mensagens",
    "enviar-exemplos",
    "enviar-exemplo",
  ],
  usage: `${PREFIX}exemplos-de-mensagens`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendReact, prefix }) => {
    await sendReact("📚");

    await sendReply(
      "*📚 EJEMPLOS DISPONIBLES*\n\n" +
        "Usa los comandos de abajo para ver ejemplos prácticos de cómo usar mis comandos:\n\n" +

        "*🔊 AUDIO*\n" +
        `• \`${prefix}enviar-audio-de-arquivo\` - Enviar audio de archivo local\n` +
        `• \`${prefix}enviar-audio-de-url\` - Enviar audio de URL\n` +
        `• \`${prefix}enviar-audio-de-buffer\` - Enviar audio de buffer\n\n` +

        "*🖼️ IMAGEN*\n" +
        `• \`${prefix}enviar-imagem-de-arquivo\` - Enviar imagen de archivo local\n` +
        `• \`${prefix}enviar-imagem-de-url\` - Enviar imagen de URL\n` +
        `• \`${prefix}enviar-imagem-de-buffer\` - Enviar imagen de buffer\n\n` +

        "*🎬 VÍDEO*\n" +
        `• \`${prefix}enviar-video-de-arquivo\` - Enviar vídeo de archivo local\n` +
        `• \`${prefix}enviar-video-de-url\` - Enviar vídeo de URL\n` +
        `• \`${prefix}enviar-video-de-buffer\` - Enviar vídeo de buffer\n\n` +

        "*🎞️ GIF*\n" +
        `• \`${prefix}enviar-gif-de-arquivo\` - Enviar GIF de archivo local\n` +
        `• \`${prefix}enviar-gif-de-url\` - Enviar GIF de URL\n` +
        `• \`${prefix}enviar-gif-de-buffer\` - Enviar GIF de buffer\n\n` +

        "*🏷️ STICKER*\n" +
        `• \`${prefix}enviar-sticker-de-arquivo\` - Enviar sticker de archivo local\n` +
        `• \`${prefix}enviar-sticker-de-url\` - Enviar sticker de URL\n` +
        `• \`${prefix}enviar-sticker-de-buffer\` - Enviar sticker de buffer\n\n` +

        "*📊 ENCUESTA*\n" +
        `• \`${prefix}enviar-enquete\` - Enviar encuestas/votaciones (elección única o múltiple)\n\n` +

        "*📍 UBICACIÓN*\n" +
        `• \`${prefix}enviar-localizacao\` - Enviar ubicación\n\n` +

        "*📲 CONTACTO*\n" +
        `• \`${prefix}enviar-contato\` - Enviar contacto\n\n` +

        "*📄 DOCUMENTO*\n" +
        `• \`${prefix}enviar-documento-de-arquivo\` - Enviar documento de archivo local\n` +
        `• \`${prefix}enviar-documento-de-url\` - Enviar documento de URL\n` +
        `• \`${prefix}enviar-documento-de-buffer\` - Enviar documento de buffer\n\n` +

        "*💬 TEXTO Y RESPUESTAS*\n" +
        `• \`${prefix}enviar-texto\` - Enviar texto (con/sin mención)\n` +
        `• \`${prefix}enviar-resposta\` - Responder mensajes (con/sin mención)\n` +
        `• \`${prefix}enviar-reacoes\` - Enviar reacciones (emojis)\n` +
        `• \`${prefix}enviar-mensagem-editada\` - Enviar mensajes editados\n\n` +

        "*📊 DATOS Y METADATOS*\n" +
        `• \`${prefix}obter-dados-grupo\` - Obtener datos del grupo (nombre, dueño, participantes)\n` +
        `• \`${prefix}obter-metadados-mensagem\` - Obtener metadatos del mensaje\n` +
        `• \`${prefix}funcoes-grupo\` - Funciones utilitarias de grupo (demostración)\n` +
        `• \`${prefix}raw-message\` - Obtener datos brutos del mensaje\n\n` +

        "*🎠 CARRUSEL (CARDS)*\n" +
        `• \`${prefix}enviar-carrossel\` - Enviar mensaje en formato carrusel (cards)\n\n` +

        "*🔘 BOTONES Y LISTAS*\n" +
        `• \`${prefix}enviar-botoes\` - Enviar mensajes con botones simples, templates e interactivos\n` +
        `• \`${prefix}enviar-lista\` - Enviar mensaje en formato de lista\n` +
        `• \`${prefix}exemplo-gatilho <parámetro>\` - Recibir el clic de botones y listas\n\n` +

        "*🧩 RICH RESPONSE*\n" +
        `• \`${prefix}enviar-texto-colorido\` - Enviar texto destacado/colorido en rich response\n` +
        `• \`${prefix}enviar-codigo\` - Enviar bloque de código en rich response\n` +
        `• \`${prefix}enviar-tabela\` - Enviar tabla en rich response\n` +
        `• \`${prefix}enviar-reels\` - Enviar reels en rich response\n` +
        `• \`${prefix}enviar-latex\` - Enviar fórmula LaTeX en rich response\n\n` +

        "*🎯 COMO USAR*\n\n" +
        "1️⃣ Ejecuta cualquier comando de la lista de arriba\n" +
        "2️⃣ Observa el comportamiento práctico\n" +
        "3️⃣ Mira el código fuente en `/src/commands/member/exemplos/`\n" +
        "4️⃣ Úsalo como base para tus propios comandos\n\n" +
        "*💡 Consejo:* ¡Todos los ejemplos incluyen explicaciones detalladas y casos de uso!\n\n" +

        "*📝 FUNCIONES DISPONIBLES*\n\n" +
        "¡Consulta el archivo `@types/index.d.ts` para ver la documentación completa de todas las funciones disponibles con ejemplos de código!",
    );
  },
};
