import { PREFIX } from "../../config.js";
import { DangerError } from "../../errors/index.js";
import { setAfkMember } from "../../utils/database.js";

export default {
  name: "afk",
  description: "Informa que estás ausente y registra el motivo. 🐱👾",
  commands: ["afk", "ausente"],
  usage: `${PREFIX}afk <motivo>`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    fullArgs,
    isGroup,
    remoteJid,
    sendSuccessReply,
    userLid,
  }) => {
    if (!isGroup) {
      throw new DangerError("Este comando solo puede ser utilizado en grupos. 🐱👾");
    }

    const reason = fullArgs.trim() || "no informado";

    setAfkMember(remoteJid, userLid, reason);

    await sendSuccessReply("¡Ausencia registrada correctamente! 🐱👾");
  },
};
