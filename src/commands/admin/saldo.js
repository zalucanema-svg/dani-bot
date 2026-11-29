import { PREFIX } from "../../config.js";
import { WarningError } from "../../errors/index.js";
import { yosoyyoStatus } from "../../services/yosoyyo-api.js";

export default {
  name: "saldo",
  description: "Consulta las solicitudes restantes de la API YOSOYYO",
  commands: ["saldo", "balance"],
  usage: `${PREFIX}saldo`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendSuccessReply }) => {
    const data = await yosoyyoStatus();
    const userData = data?.user_data;

    if (!userData) {
      throw new WarningError("No se pudo consultar el saldo de YOSOYYO.");
    }

    const format = (value) =>
      Number(value || 0).toLocaleString("es-ES");

    await sendSuccessReply(`🤖 *Saldo de la API YOSOYYO*

👤 *Usuario:* ${userData.username || "desconocido"}
📊 *Uso diario:* ${format(userData.daily_requests_used)}/${format(userData.daily_limit)}
🔢 *Solicitudes restantes:* ${format(userData.remaining_requests)}`);
  },
};
