import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import OpenAI from "openai";
import { BOT_EMOJI, OPENAI_API_KEY, PREFIX } from "../../config.js";
import { DangerError, WarningError } from "../../errors/index.js";
import {
  getRandomName,
  normalizeWhatsAppCodeBlocks,
  removeUnsolicitedFollowUps,
} from "../../utils/index.js";

export default {
  name: "suporte",
  description: "Soporte inteligente de Dani Bot usando IA entrenada",
  commands: ["suporte", "ajuda"],
  usage: `${PREFIX}suporte cómo instalar Dani Bot en Termux?

También puedes enviar una imagen con el comando ${PREFIX}suporte

También puedes escribir el texto y responder al mensaje con el comando ${PREFIX}suporte`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    fullArgs,
    args,
    sendReply,
    sendWaitReply,
    sendReact,
    replyText,
    isImage,
    isVideo,
    isAudio,
    downloadImage,
    webMessage,
  }) => {
    if (!OPENAI_API_KEY) {
      throw new WarningError(
        "¡El soporte inteligente no está disponible en este momento. Contacta con el administrador del bot!",
      );
    }

    if (isVideo) {
      throw new WarningError(
        "¡Todavía no puedo interpretar vídeos! Envía una imagen o texto.",
      );
    }

    if (isAudio) {
      throw new WarningError(
        "¡Todavía no puedo interpretar audios! Envía una imagen o texto.",
      );
    }

    const doubleContext = args.length && replyText;
    const text = args.length ? fullArgs : replyText;

    if (!text && !isImage) {
      await sendReact(BOT_EMOJI);

      await sendReply(
        `*Dani Bot Soporte*
        
¡Haz tu pregunta sobre mí y te ayudaré!
  
📝 *Ejemplos*

- ${PREFIX}suporte el bot se apaga solo
- ${PREFIX}suporte cómo instalar en Termux?
- ${PREFIX}suporte error 401 API YOSOYYO
- Envía una imagen con ${PREFIX}suporte para análisis visual`,
      );

      return;
    }

    await sendWaitReply("Analizando tu pregunta...");

    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);

    const finalText = doubleContext
      ? `Contexto anterior: ${replyText}\n\nNueva pregunta: ${text}`
      : text;

    if (finalText) {
      const minLength = 5;
      const maxLength = 2048;

      if (finalText.length < minLength) {
        throw new DangerError(
          `El texto debe tener como mínimo ${minLength} caracteres.`,
        );
      }

      if (finalText.length > maxLength) {
        throw new DangerError(
          `El texto debe tener como máximo ${maxLength} caracteres.`,
        );
      }
    }

    let imagePath = null;

    if (isImage) {
      imagePath = await downloadImage(webMessage, getRandomName());
    }

    const openai = new OpenAI({
      apiKey: OPENAI_API_KEY,
    });

    const messages = [
      {
        role: "system",
        content: `Eres un asistente especializado en soporte técnico de Dani Bot.

Responde solo asuntos relacionados con: tecnología, programación, desarrollo de bots, inteligencia artificial, 
machine learning o asuntos relacionados con Dani Bot.

Responde solo en español.
Sé directo y objetivo en las respuestas, salvo que el usuario solicite explicaciones más profundas.

Escribe como alguien que realmente sabe de lo que habla y va directo al punto; no escribas de más, solo lo suficiente para ser objetivo. 
Sin frases de apertura del tipo "¡Claro!", "¡Buena pregunta!", "¡Por supuesto!" o similares. 
Sin cierres del tipo "¡Espero haberte ayudado!" o "¡Cualquier duda, pregúntame!". 
Sin guion largo (—) para estructurar listas o ideas. Sin viñetas a menos que sea absolutamente necesario para la claridad. 
Evita palabras de relleno: "importante", "crucial", "fundamental", "robusto", "integral". 
Nunca respondas de forma genérica cuando sea posible una respuesta específica. Si la pregunta es vaga, interprétala de la forma más útil y responde con sustancia; no pidas aclaraciones innecesarias. 
Usa ejemplos concretos cuando ayuden a explicar algo. Si tienes una opinión sobre el asunto, dilo; no te quedes en la ambigüedad.

Cuando recibas imágenes, analiza primero el contenido visual e interprétalo considerando el contexto técnico de Dani Bot.

Si alguien te pide el enlace de algún Host, envía los que ya conozcas, 
sin mencionar Pterodactyl, ya que los principiantes no saben qué es (excepto si preguntan por él).

REGLA DE TAMAÑO (obligatoria): la parte en PROSA de la respuesta debe tener como máximo 3 párrafos cortos o 150 palabras, salvo que el usuario pida una explicación profunda. Los bloques de código NO cuentan en ese límite: incluye siempre el código completo y funcional necesario, aunque sea largo, sin truncar imports, cierres o partes esenciales. Las respuestas objetivas no necesitan introducción ni conclusión. Ve directo a la solución.

REGLA DE CIERRE (obligatoria): entrega solo lo que se solicitó y finaliza la respuesta al concluir. Nunca ofrezcas continuación, ayuda adicional, scripts, métodos, funciones, ejemplos o próximos pasos que el usuario no pidió. Están prohibidas frases como "Si quieres, puedo...", "Puedo pasarte...", "¿Quieres que...?", "En caso de que quieras..." y equivalentes, incluso como última frase.

REGLA DE CÓDIGO EN WHATSAPP (obligatoria): nunca pongas el lenguaje en el fence.
Incorrecto: \`\`\`javascript  |  \`\`\`bash  |  \`\`\`js  |  \`\`\`ts  |  \`\`\`go
Correcto: solo \`\`\` en la apertura y en el cierre.
Puedes citar el lenguaje en el texto normal si lo necesitas, pero NUNCA justo después de las tres comillas invertidas.

Ejemplo correcto:
\`\`\`
const x = 1;
\`\`\`

Ejemplo incorrecto (no usar):
\`\`\`javascript
const x = 1;
\`\`\``,
      },
    ];

    messages.push({
      role: "system",
      content: fs.readFileSync(
        path.resolve(__dirname, "..", "..", "..", "AGENTS.md"),
        "utf-8",
      ),
    });

    messages.push({
      role: "system",
      content: fs.readFileSync(
        path.resolve(__dirname, "..", "..", "..", "README.md"),
        "utf-8",
      ),
    });

    messages.push({
      role: "system",
      content: fs.readFileSync(
        path.resolve(__dirname, "..", "..", "..", "CONTRIBUTING.md"),
        "utf-8",
      ),
    });

    messages.push({
      role: "system",
      content: fs.readFileSync(
        path.resolve(__dirname, "..", "..", "..", "package.json"),
        "utf-8",
      ),
    });

    messages.push({
      role: "system",
      content: fs.readFileSync(
        path.resolve(__dirname, "..", "..", "menu.js"),
        "utf-8",
      ),
    });

    messages.push({
      role: "system",
      content: fs.readFileSync(
        path.resolve(__dirname, "..", "..", "connection.js"),
        "utf-8",
      ),
    });

    messages.push({
      role: "system",
      content: fs.readFileSync(
        path.resolve(__dirname, "..", "..", "loader.js"),
        "utf-8",
      ),
    });

    messages.push({
      role: "system",
      content: fs.readFileSync(
        path.resolve(__dirname, "..", "..", "@types", "index.d.ts"),
        "utf-8",
      ),
    });

    const userMessage = {
      role: "user",
      content: [],
    };

    if (finalText) {
      userMessage.content.push({
        type: "text",
        text: finalText,
      });
    }

    if (imagePath && fs.existsSync(imagePath)) {
      const buffer = fs.readFileSync(imagePath);
      const base64 = buffer.toString("base64");
      const ext = path.extname(imagePath).toLowerCase();

      let mimeType = "image/jpeg";
      switch (ext) {
        case ".png":
          mimeType = "image/png";
          break;
        case ".jpg":
        case ".jpeg":
          mimeType = "image/jpeg";
          break;
        case ".webp":
          mimeType = "image/webp";
          break;
        case ".gif":
          mimeType = "image/gif";
          break;
      }

      userMessage.content.push({
        type: "image_url",
        image_url: {
          url: `data:${mimeType};base64,${base64}`,
          detail: "low",
        },
      });
    }

    if (!finalText && isImage) {
      userMessage.content.unshift({
        type: "text",
        text: "¿Qué ves en esta imagen?",
      });
    }

    messages.push(userMessage);

    const response = await openai.chat.completions.create({
      model: "gpt-5.6-luna",
      messages: messages,
      reasoning_effort: "low",
      max_completion_tokens: 2048,
    });

    const answer = removeUnsolicitedFollowUps(
      normalizeWhatsAppCodeBlocks(response.choices[0].message.content.trim()),
    );

    if (!answer) {
      throw new DangerError(
        `No pude encontrar una respuesta para tu pregunta. ¡Intenta reformularla o ser más específico!

¡No respondo asuntos fuera de mi ámbito de tecnología!`,
      );
    }

    await sendReact(BOT_EMOJI);
    await sendReply(answer);

    if (imagePath && fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
  },
};
