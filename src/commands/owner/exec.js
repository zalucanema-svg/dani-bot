/**
 * Desarrollado por: Mkg
 * Refactorizado por: Dev Gui
 * Protecciones de seguridad implementadas
 *
 * @author Dev Gui
 */
import { exec as execChild } from "child_process";
import { PREFIX } from "../../config.js";
import { DangerError } from "../../errors/index.js";
import { isBotOwner } from "../../middlewares/index.js";

const DANGEROUS_COMMANDS = [
  ":()",
  "mkfs",
  "fdisk",
  "parted",
  "format",
  "halt",
  "poweroff",
  "reboot",
  "shutdown",
  "init 0",
  "init 6",
];

const DANGEROUS_PATTERNS = [
  /:\(\)\s*\{/i,
  /rm\s+-rf\s+\/($|\s)/i,
  /rm\s+-rf\s+~\/\*/i,
  /rm\s+-rf\s+\*($|\s)/i,
  /dd\s+.*of=\/dev\/sd[a-z]/i,
  /mkfs\.[a-z]+\s+\/dev/i,
  /:\(\)\s*\{.*fork/i,
  /curl.*\|\s*bash/i,
  /wget.*\|\s*bash/i,
  /curl.*\|\s*sh/i,
  /wget.*\|\s*sh/i,
  /chmod\s+777\s+\//i,
  /chown\s+.*\s+\//i,
  />\s*\/dev\/sd[a-z]/i,
];

function isSafeCommand(command) {
  const trimmedCommand = command.trim();
  const lowerCommand = trimmedCommand.toLowerCase();

  for (const dangerous of DANGEROUS_COMMANDS) {
    if (lowerCommand.includes(dangerous.toLowerCase())) {
      return {
        safe: false,
        reason: `Comando peligroso detectado: ${dangerous}`,
      };
    }
  }

  for (const pattern of DANGEROUS_PATTERNS) {
    if (pattern.test(trimmedCommand)) {
      return {
        safe: false,
        reason: `Patrón peligroso detectado: operación destructiva bloqueada`,
      };
    }
  }

  return { safe: true };
}

export default {
  name: "exec",
  description: "💻 Ejecuta comandos de terminal directamente desde el bot.",
  commands: ["exec"],
  usage: `${PREFIX}exec comando
  
🛡️ Los comandos destructivos del sistema están bloqueados por seguridad, como formatear discos, apagar el sistema, bombas fork, etc.

📌 Ejemplos permitidos: 
- ls, pwd, cat archivo.txt
- npm install, yarn add, pnpm install
- git status, git pull, git commit
- node script.js, python archivo.py
- rm archivo.txt, mv origen destino
- chmod 755 script.sh
- mkdir, touch, cp, etc.

⚙️ Ejecuta comandos del terminal según los permisos disponibles.
🔒 Las operaciones destructivas críticas están bloqueadas para proteger el sistema.
🚫 Esto incluye formateo de discos, apagado del sistema, fork bombs y otras operaciones peligrosas.
⚠️ Usa este comando con responsabilidad y verifica siempre lo que vas a ejecutar.
🐱👾 La protección de seguridad se mantiene activa para evitar daños críticos al sistema.

Este comando puede causar daños críticos al sistema si se utiliza incorrectamente.`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ fullArgs, sendSuccessReply, sendErrorReply, userLid }) => {
    if (!isBotOwner({ userLid })) {
      throw new DangerError("⛔ ¡Solo el dueño del bot puede usar este comando!");
    }

    if (!fullArgs) {
      throw new DangerError(
        `❌ Uso correcto: ${PREFIX}exec comando\n\n💻 Ejecuta un comando del terminal.\n🛡️ Solo las operaciones destructivas críticas están bloqueadas, como formateo de discos, apagado del sistema y fork bombs.\n\n⚠️ Escribe un comando después de ${PREFIX}exec para ejecutarlo.`
      );
    }

    const safetyCheck = isSafeCommand(fullArgs);

    if (!safetyCheck.safe) {
      throw new DangerError(
        `⛔ ¡Comando bloqueado por seguridad!\n\n🔎 Motivo: ${safetyCheck.reason}\n\n🛡️ La ejecución fue detenida para proteger el sistema.\n⚠️ Este comando podría causar daños críticos al sistema.`
      );
    }

    const timeoutMs = 15000;
    const maxBuffer = 1024 * 1024;

    execChild(
      fullArgs,
      {
        timeout: timeoutMs,
        maxBuffer: maxBuffer,
      },
      async (error, stdout, stderr) => {
        if (error) {
          if (error.code === "ETIMEDOUT") {
            await sendErrorReply("⏱️ Comando cancelado por tiempo de espera (15s)");
          }

          if (error.message.includes("maxBuffer")) {
            await sendErrorReply("📊 La salida es demasiado grande, comando cancelado");
          }

          await sendErrorReply(error.message);
        }

        let output = stdout || stderr || "ℹ️ Comando ejecutado sin salida.";

        const maxOutputLength = 3500;

        if (output.length > maxOutputLength) {
          output =
            output.substring(0, maxOutputLength) + "\n\n... (salida truncada)";
        }

        output = output.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");

        await sendSuccessReply(
          `✅ Resultado del comando: \`${fullArgs}\`\n\n` +
            `\`\`\`\n${output.trim()}\n\`\`\``
        );
      }
    );
  },
};
