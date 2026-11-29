import { delay } from "baileys";
import { PREFIX } from "../../../config.js";

export default {
  name: "enviar-documento-de-url",
  description: "Ejemplo de cómo enviar documentos desde URLs",
  commands: ["enviar-documento-de-url"],
  usage: `${PREFIX}enviar-documento-de-url`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendDocumentFromURL, sendReact }) => {
    await sendReact("📄");

    await delay(3000);

    await sendReply(
      "Voy a enviar diferentes tipos de documentos desde URLs"
    );

    await delay(3000);

    await sendDocumentFromURL(
      "https://api.spiderx.com.br/storage/samples/sample-document.pdf",
      "application/pdf",
      "documento-pdf-da-url.pdf"
    );

    await delay(3000);

    await sendDocumentFromURL(
      "https://api.spiderx.com.br/storage/samples/sample-text.txt",
      "text/plain",
      "arquivo-texto-da-url.txt"
    );

    await delay(3000);

    await sendDocumentFromURL(
      "https://raw.githubusercontent.com/guiireal/takeshi-bot/refs/heads/main/README.md",
      "text/markdown",
      "readme-exemplo.md"
    );

    await delay(3000);

    await sendReply("También puedes enviar documentos con mimetype predeterminado:");

    await delay(3000);

    await sendDocumentFromURL(
      "https://api.spiderx.com.br/storage/samples/sample-document.pdf"
    );

    await delay(3000);

    await sendReply(
      "Para enviar documentos de URL, usa la función sendDocumentFromURL(url, mimetype, fileName).\n\n" +
        "Esto es útil cuando tienes documentos alojados en línea u obtenidos de APIs."
    );

    await delay(3000);

    await sendReply(
      "💡 *Consejo:* Asegúrate de que la URL apunte a un archivo válido y accesible."
    );
  },
};
