import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { setPrefix } from "../../utils/database.js";

export default {
  name: "set-prefix",
  description: "🔧 Cambia el prefijo utilizado para mis comandos.",
  commands: [
    "set-prefix",
    "altera-prefix",
    "altera-prefixo",
    "alterar-prefix",
    "alterar-prefixo",
    "muda-prefix",
    "muda-prefixo",
    "mudar-prefix",
    "mudar-prefixo",
    "set-prefixo",
  ],
  usage: `${PREFIX}set-prefix =`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, args, sendSuccessReply }) => {
    if (!args.length) {
      throw new InvalidParameterError(
        "⚠️ ¡Debes proporcionar un prefijo!\n\n🔧 Ejemplo: usa el comando seguido del carácter que quieres establecer como nuevo prefijo."
      );
    }
    if (args.length !== 1) {
      throw new InvalidParameterError(
        "❌ ¡El prefijo debe tener solamente 1 carácter!\n\n📌 Elige un único símbolo o carácter para utilizarlo como prefijo."
      );
    }
    const newPrefix = args[0];
    setPrefix(remoteJid, newPrefix);
    await sendSuccessReply(
      `✅ ¡Prefijo cambiado correctamente!\n\n🔧 El nuevo prefijo es: ${newPrefix}\n📌 Este prefijo ya está configurado para este grupo.\n🐱👾 Ahora puedes utilizarlo para ejecutar los comandos del bot.`
    );
  },
};