import { delay } from "baileys";
import path from "node:path";
import { ASSETS_DIR, PREFIX } from "../../../config.js";

export default {
  name: "enviar-documento-de-arquivo",
  description: "Ejemplo de cómo enviar documentos desde archivos locales",
  commands: ["enviar-documento-de-arquivo"],
  usage: `${PREFIX}enviar-documento-de-arquivo`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply, sendDocumentFromFile, sendReact }) => {
    await sendReact("📄");

    await delay(3000);

    await sendReply(
      "Voy a enviar diferentes tipos de documentos desde archivos locales"
    );

    await delay(3000);

    await sendDocumentFromFile(
      path.join(ASSETS_DIR, "samples", "sample-document.pdf"),
      "application/pdf",
      "documento-exemplo.pdf"
    );

    await delay(3000);

    await sendDocumentFromFile(
      path.join(ASSETS_DIR, "samples", "sample-text.txt"),
      "text/plain",
      "arquivo-texto-exemplo.txt"
    );

    await delay(3000);

    await sendDocumentFromFile(
      path.join(ASSETS_DIR, "samples", "sample-document.txt"),
      "text/plain",
      "outro-documento.txt"
    );

    await delay(3000);

    await sendReply("También puedes enviar documentos con mimetype predeterminado:");

    await delay(3000);

    await sendDocumentFromFile(
      path.join(ASSETS_DIR, "samples", "sample-document.pdf")
    );

    await delay(3000);

    await sendReply(
      "Para enviar documentos desde archivo, usa la función sendDocumentFromFile(filePath, mimetype, fileName).\n\n" +
        "Esto es útil cuando tienes documentos almacenados localmente en el servidor."
    );

    await delay(3000);

    await sendReply(
      "💡 *Consejo:* Puedes especificar el mimetype para diferentes tipos: PDF, TXT, DOC, XLS, etc."
    );
  },
};
