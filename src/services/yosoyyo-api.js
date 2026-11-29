/**
 * Funciones de comunicación
 * con la API YOSOYYO.
 *
 * @author Dev Gui
 */
import axios from "axios";

import { PREFIX, YOSOYYO_API_BASE_URL } from "../config.js";
import { getYosoyyoApiToken } from "../utils/database.js";

const REQUEST_TIMEOUT = 30_000;

function isApiKeyConfigured(apiKey) {
  return (
    typeof apiKey === "string" &&
    apiKey.trim() !== "" &&
    apiKey !== "seu_token_aqui" &&
    apiKey !== "tu_api_key_aqui"
  );
}

export let yosoyyoApiKeyConfigured = isApiKeyConfigured(getYosoyyoApiToken());

const messageIfApiKeyNotConfigured = `API Key de YOSOYYO no configurada!

Para configurar, abre la carpeta \`src\` y edita \`config.js\`:

\`export const YOSOYYO_API_KEY = "tu_api_key_aqui";\`

o usa el comando ${PREFIX}set-yosoyyo-api-token tu_api_key_aqui

Consigue tu key en: https://api-yosoyyo-api-ofc.onrender.com/

No olvides que el prefijo del bot es ${PREFIX}.`;

export function refreshYosoyyoApiKeyStatus() {
  yosoyyoApiKeyConfigured = isApiKeyConfigured(getYosoyyoApiToken());

  return yosoyyoApiKeyConfigured;
}

function requireApiKey() {
  const apiKey = getYosoyyoApiToken();

  yosoyyoApiKeyConfigured = isApiKeyConfigured(apiKey);

  if (!yosoyyoApiKeyConfigured) {
    throw new Error(messageIfApiKeyNotConfigured);
  }

  return apiKey.trim();
}

function getErrorMessage(payload, fallback) {
  if (typeof payload === "string") {
    return payload;
  }

  return payload?.message || payload?.error || fallback;
}

function toError(error, fallback) {
  if (error?.code === "ECONNABORTED") {
    return new Error("La API YOSOYYO tardó demasiado en responder.");
  }

  if (error instanceof Error) {
    return error;
  }

  return new Error(fallback);
}

async function requestResult(endpoint, params = {}, options = {}) {
  const apiKey = requireApiKey();
  const url = `${YOSOYYO_API_BASE_URL}${endpoint}`;

  try {
    const response = await axios({
      method: options.method || "get",
      url,
      params: { ...params, apiKey },
      data: options.data,
      timeout: REQUEST_TIMEOUT,
      validateStatus: () => true,
    });

    const payload = response.data;

    if (response.status < 200 || response.status >= 300) {
      throw new Error(
        getErrorMessage(payload, `La API YOSOYYO respondió HTTP ${response.status}.`),
      );
    }

    if (payload && typeof payload === "object" && payload.status === false) {
      throw new Error(payload.message || payload.error || "La API YOSOYYO rechazó la solicitud.");
    }

    if (payload && typeof payload === "object" && "result" in payload) {
      return payload.result;
    }

    return payload;
  } catch (error) {
    throw toError(error, "No se pudo consultar la API YOSOYYO.");
  }
}

async function requestBinary(endpoint, params = {}, options = {}) {
  const apiKey = requireApiKey();
  const url = `${YOSOYYO_API_BASE_URL}${endpoint}`;

  try {
    const response = await axios({
      method: options.method || "get",
      url,
      params: { ...params, apiKey },
      data: options.data,
      responseType: "arraybuffer",
      timeout: REQUEST_TIMEOUT,
      validateStatus: () => true,
    });

    const contentType = String(response.headers?.["content-type"] || "");

    if (
      response.status < 200 ||
      response.status >= 300 ||
      contentType.includes("application/json")
    ) {
      let payload;

      try {
        payload = JSON.parse(Buffer.from(response.data).toString("utf8"));
      } catch {
        payload = null;
      }

      throw new Error(
        getErrorMessage(payload, `La API YOSOYYO respondió HTTP ${response.status}.`),
      );
    }

    return Buffer.from(response.data);
  } catch (error) {
    throw toError(error, "No se pudo descargar el archivo desde la API YOSOYYO.");
  }
}

function requireText(value, label) {
  const text = String(value || "").trim();

  if (!text) {
    throw new Error(`Debes indicar ${label}.`);
  }

  return text;
}

function requireUrl(value) {
  const url = requireText(value, "una URL");

  if (!/^https?:\/\//i.test(url)) {
    throw new Error("Debes indicar una URL válida (http:// o https://).");
  }

  return url;
}

const URL_KEYS = [
  "download",
  "downloadUrl",
  "downloadLink",
  "descarga",
  "dl",
  "video",
  "audio",
  "HD",
  "SD",
  "media",
  "links",
  "results",
  "result",
  "url",
  "videoUrl",
];

function isHttpUrl(value) {
  return typeof value === "string" && /^https?:\/\//i.test(value.trim());
}

/**
 * Extrae la primera URL de descarga de las respuestas de YOSOYYO,
 * que no siempre usan el mismo nombre de campo.
 */
export function getDownloadUrl(value, preferredKey = null) {
  const seen = new WeakSet();
  const keys = preferredKey ? [preferredKey, ...URL_KEYS] : URL_KEYS;

  function walk(node) {
    if (isHttpUrl(node)) {
      return node.trim();
    }

    if (!node || typeof node !== "object" || seen.has(node)) {
      return null;
    }

    seen.add(node);

    if (Array.isArray(node)) {
      for (const item of node) {
        const url = walk(item);

        if (url) {
          return url;
        }
      }

      return null;
    }

    for (const key of keys) {
      const url = walk(node[key]);

      if (url) {
        return url;
      }
    }

    return null;
  }

  return walk(value);
}

export function youtubeSearch(query) {
  return requestResult("/api/youtube", { q: requireText(query, "qué buscar") });
}

export function ytSearch(query) {
  return requestResult("/api/ytsearch", { q: requireText(query, "qué buscar") });
}

export function youtubeV2(url, format = "mp3") {
  return requestResult("/api/youtube/v2", {
    url: requireUrl(url),
    format,
  });
}

export function ytShorts(url) {
  return requestResult("/api/ytshorts", { url: requireUrl(url) });
}

export function spotifySearch(query) {
  return requestResult("/api/spotifysearch", {
    q: requireText(query, "qué buscar"),
  });
}

export function spotifyDownload(url) {
  return requestResult("/api/spotifydl", { url: requireUrl(url) });
}

export function pinterestSearch(query, limit = 10) {
  return requestResult("/api/pinterest", {
    q: requireText(query, "qué buscar"),
    limite: limit,
  });
}

export function tiktokSearch(query) {
  return requestResult("/api/tiktoksearch", {
    q: requireText(query, "qué buscar"),
  });
}

export function instagramDownload(url) {
  return requestResult("/api/instagram", { url: requireUrl(url) });
}

export function facebookDownload(url) {
  return requestResult("/api/facebook", { url: requireUrl(url) });
}

export function fbstalk(url) {
  return requestResult("/api/fbstalk", { url: requireUrl(url) });
}

export function mediafireDownload(url) {
  return requestResult("/api/mediafire", { url: requireUrl(url) });
}

export function toUrl(url) {
  return requestResult("/api/tourl", {}, {
    method: "post",
    data: { url: requireUrl(url) },
  });
}

export function stickerPackSearch(query, page = 1) {
  return requestResult("/api/stickerpack", {
    q: requireText(query, "qué buscar"),
    page,
  });
}

export function stickerPackDetail(slug) {
  return requestResult("/api/stickerpack/detail", {
    slug: requireText(slug, "el slug del pack"),
  });
}

export function bratImage(text, color = "verde") {
  return requestBinary("/api/brat", {
    text: requireText(text, "el texto"),
    color,
  });
}

export function bratVideo(text, theme = "white", format = "mp4") {
  return requestBinary("/api/bratvid", {
    text: requireText(text, "el texto"),
    theme,
    format,
  });
}

export function audioTranscribe(url) {
  return requestResult("/api/audiotranscribe", { url: requireUrl(url) });
}

export function deepseek(prompt) {
  return requestResult(
    "/api/deepseek",
    {},
    {
      method: "post",
      data: { prompt: requireText(prompt, "el texto para DeepSeek") },
    },
  );
}

export function textToSpeech(text, lang = "es") {
  return requestBinary("/api/tts", {
    text: requireText(text, "el texto a convertir en audio"),
    lang,
  });
}

export function ocrImage(buffer, mimeType = "image/png") {
  if (!Buffer.isBuffer(buffer)) {
    throw new Error("Debes indicar un buffer de imagen válido.");
  }

  return requestResult(
    "/api/ocr",
    {},
    {
      method: "post",
      data: {
        base64: buffer.toString("base64"),
        mimeType,
      },
    },
  );
}

export function qrCode(text, color = "verde") {
  return requestBinary("/api/qr", {
    text: requireText(text, "el texto del QR"),
    color,
  });
}

export function lyrics(query) {
  return requestResult("/api/lyrics", {
    q: requireText(query, "el nombre de la canción"),
  });
}

export function translate(text, to, from = null) {
  const params = {
    text: requireText(text, "el texto a traducir"),
    to: requireText(to, "el idioma de destino"),
  };

  if (from) {
    params.from = from;
  }

  return requestResult("/api/translate", params);
}

export function screenshot(url) {
  return requestResult("/api/ssweb", {
    url: requireUrl(url),
    json: true,
  });
}

export function levelCard({ name, level, xp, maxXp, background, avatar }) {
  const params = {
    name: requireText(name, "el nombre"),
    level,
    xp,
    maxXp,
  };

  if (background) params.background = background;
  if (avatar) params.avatar = avatar;

  return requestBinary("/api/levelcard", params);
}

export function birthdayCard({ name, age, date, message, color, image }) {
  const params = {
    name: requireText(name, "el nombre"),
    age: requireText(age, "la edad"),
    date: requireText(date, "la fecha"),
  };

  if (message) params.message = message;
  if (color) params.color = color;
  if (image) params.image = image;

  return requestBinary("/api/birthday", params);
}

export function birthdayVideo({ name, age, date, message, color, media }) {
  const params = {
    name: requireText(name, "el nombre"),
    age: requireText(age, "la edad"),
    date: requireText(date, "la fecha"),
  };

  if (message) params.message = message;
  if (color) params.color = color;
  if (media) params.media = media;

  return requestBinary("/api/birthdayvid", params);
}

export function rouletteVideo(options) {
  return requestBinary("/api/ruleta", {
    options: requireText(options, "las opciones de la ruleta"),
  });
}

export function welcomeBanner({
  width = 1000,
  height = 500,
  backgroundUrl,
  profileUrl,
  profileSize = 200,
  profileX = 500,
  profileY = 200,
  text1 = "Bienvenido",
  text1X = 500,
  text1Y = 350,
  text2 = null,
  text2X = 500,
  text2Y = 420,
}) {
  const params = {
    width,
    height,
    backgroundUrl: requireUrl(backgroundUrl),
    profileUrl: requireUrl(profileUrl),
    profileSize,
    profileX,
    profileY,
    text1: requireText(text1, "el texto del banner"),
    text1X,
    text1Y,
  };

  if (text2) {
    params.text2 = text2;
    params.text2X = text2X;
    params.text2Y = text2Y;
  }

  return requestBinary("/api/image/welcome-banner", params);
}

export function youtubeList(queryOrUrl) {
  const value = requireText(queryOrUrl, "una búsqueda o URL de YouTube");
  const params = /^https?:\/\//i.test(value) ? { url: value } : { q: value };

  return requestResult("/api/ytlist", params);
}

export function yosoyyoStatus() {
  return requestResult("/api/status");
}

export async function uploadToUrl(buffer, filename = "archivo.png") {
  if (!Buffer.isBuffer(buffer)) {
    throw new Error("Debes indicar un buffer de archivo válido.");
  }

  const result = await requestResult(
    "/api/tourl",
    {},
    {
      method: "post",
      data: {
        base64: buffer.toString("base64"),
        filename,
      },
    },
  );

  const url =
    result?.results?.find?.((item) => isHttpUrl(item?.url))?.url ||
    getDownloadUrl(result);

  if (!url) {
    throw new Error("YOSOYYO no devolvió ninguna URL de descarga.");
  }

  return url;
}
