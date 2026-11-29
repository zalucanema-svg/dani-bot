/**
 * API HTTP local (solo 127.0.0.1).
 *
 * @author Dev Gui
 */
import crypto from "node:crypto";
import http from "node:http";

import {
  BOT_EMOJI,
  BOT_NAME,
  LOCAL_API_ENABLED,
  LOCAL_API_HOST,
  LOCAL_API_PORT,
  LOCAL_API_TOKEN,
  ONLY_GROUP_ID,
  PREFIX,
} from "../config.js";
import { badMacHandler } from "../utils/badMacHandler.js";
import {
  getLocalApiToken,
  getPrefix,
  isActiveGroup,
  setLocalApiToken,
} from "../utils/database.js";
import { errorLog, infoLog, warningLog } from "../utils/logger.js";
import { yosoyyoApiKeyConfigured } from "../services/yosoyyo-api.js";
import { getRuntimeSocket, getRuntimeSnapshot } from "../runtime/state.js";

const MAX_BODY_BYTES = 256 * 1024;

let server = null;

function sendJson(response, status, data) {
  const body = JSON.stringify(data);

  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
  });
  response.end(body);
}

function safeEqual(provided, expected) {
  const providedBuffer = Buffer.from(String(provided));
  const expectedBuffer = Buffer.from(String(expected));

  if (providedBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(providedBuffer, expectedBuffer);
}

function isAuthorized(request, token) {
  const authorization = String(request.headers.authorization || "");
  const bearer = authorization.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length).trim()
    : "";
  const provided = bearer || String(request.headers["x-api-key"] || "");

  return safeEqual(provided, token);
}

function resolveToken() {
  const configuredToken = String(LOCAL_API_TOKEN || "").trim();

  if (configuredToken) {
    return configuredToken;
  }

  const savedToken = getLocalApiToken();

  if (savedToken) {
    return savedToken;
  }

  const generatedToken = crypto.randomBytes(24).toString("hex");

  setLocalApiToken(generatedToken);
  infoLog(`🔑 Token de la API local: ${generatedToken}`);

  return generatedToken;
}

async function readJsonBody(request) {
  let raw = "";

  for await (const chunk of request) {
    raw += chunk;

    if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) {
      throw new Error("body_too_large");
    }
  }

  if (!raw.trim()) {
    return {};
  }

  try {
    return JSON.parse(raw);
  } catch {
    throw new Error("invalid_json");
  }
}

function normalizeJid(value) {
  const text = String(value || "").trim();

  if (!text) {
    return null;
  }

  if (text.includes("@")) {
    return /^\d+@(s\.whatsapp\.net|g\.us|lid)$/.test(text) ? text : null;
  }

  const digits = text.replace(/\D/g, "");

  return digits ? `${digits}@s.whatsapp.net` : null;
}

export function createApiHandler({
  token = null,
  getSocket = getRuntimeSocket,
  getState = getRuntimeSnapshot,
} = {}) {
  const activeToken = token || resolveToken();

  return async function apiHandler(request, response) {
    try {
      const { pathname } = new URL(request.url, `http://${LOCAL_API_HOST}`);

      if (!isAuthorized(request, activeToken)) {
        return sendJson(response, 401, {
          ok: false,
          error: "Token inválido. Use: Authorization: Bearer <token>",
        });
      }

      if (pathname === "/health" && request.method === "GET") {
        return sendJson(response, 200, {
          ok: true,
          uptime: process.uptime(),
          timestamp: new Date().toISOString(),
        });
      }

      const socket = getSocket();

      if (!socket) {
        return sendJson(response, 503, {
          ok: false,
          error: "El socket de WhatsApp todavía no está disponible.",
        });
      }

      const state = getState();

      if (pathname === "/status" && request.method === "GET") {
        return sendJson(response, 200, {
          ok: true,
          ...state,
          badMac: badMacHandler.getStats(),
          uptime: process.uptime(),
          memory: process.memoryUsage(),
        });
      }

      if (pathname === "/config" && request.method === "GET") {
        return sendJson(response, 200, {
          ok: true,
          config: {
            prefix: PREFIX,
            botName: BOT_NAME,
            botEmoji: BOT_EMOJI,
            onlyGroupId: ONLY_GROUP_ID,
            localApi: {
              enabled: LOCAL_API_ENABLED,
              host: LOCAL_API_HOST,
              port: LOCAL_API_PORT,
            },
            yosoyyoConfigured: Boolean(yosoyyoApiKeyConfigured),
          },
        });
      }

      if (state.connection && state.connection !== "open") {
        return sendJson(response, 503, {
          ok: false,
          error: `WhatsApp no está conectado (${state.connection}).`,
        });
      }

      if (pathname === "/send" && request.method === "POST") {
        const body = await readJsonBody(request);
        const jid = normalizeJid(body.jid || body.number || body.to);
        const text = String(body.text || body.message || "").trim();

        if (!jid) {
          return sendJson(response, 400, {
            ok: false,
            error: "Indica un jid/número válido.",
          });
        }

        if (!text) {
          return sendJson(response, 400, {
            ok: false,
            error: "Indica el texto del mensaje.",
          });
        }

        const result = await socket.sendMessage(jid, { text });

        return sendJson(response, 200, {
          ok: true,
          jid,
          key: result?.key || null,
        });
      }

      if (pathname === "/groups" && request.method === "GET") {
        const groups = await socket.groupFetchAllParticipating();
        const data = Object.values(groups || {}).map((group) => ({
          id: group.id,
          subject: group.subject || null,
          participants: group.participants?.length || 0,
          prefix: getPrefix(group.id),
          active: isActiveGroup(group.id),
        }));

        return sendJson(response, 200, { ok: true, groups: data });
      }

      return sendJson(response, 404, {
        ok: false,
        error: "Endpoint no encontrado.",
      });
    } catch (error) {
      if (error.message === "invalid_json") {
        return sendJson(response, 400, { ok: false, error: "JSON inválido." });
      }

      if (error.message === "body_too_large") {
        return sendJson(response, 413, { ok: false, error: "Body demasiado grande." });
      }

      errorLog(`Error en la API local: ${error.message}`);

      return sendJson(response, 500, {
        ok: false,
        error: "Error interno de la API local.",
      });
    }
  };
}

export async function startHttpApi() {
  if (!LOCAL_API_ENABLED) {
    warningLog("API local desactivada en config.js.");

    return null;
  }

  if (server) {
    return server;
  }

  const token = resolveToken();
  const handler = createApiHandler({ token });

  server = http.createServer(handler);

  try {
    await new Promise((resolve, reject) => {
      const onError = (error) => reject(error);

      server.once("error", onError);
      server.listen(LOCAL_API_PORT, LOCAL_API_HOST, () => {
        server.removeListener("error", onError);
        resolve();
      });
    });
  } catch (error) {
    server = null;

    throw error;
  }

  server.on("error", (error) => errorLog(`Error en el servidor de la API local: ${error.message}`));

  infoLog(`🌐 API local en http://${LOCAL_API_HOST}:${LOCAL_API_PORT}`);

  return server;
}

export async function stopHttpApi() {
  if (!server) {
    return;
  }

  const currentServer = server;

  server = null;

  await new Promise((resolve) => currentServer.close(resolve));
}
