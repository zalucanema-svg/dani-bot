import assert from "node:assert";
import http from "node:http";
import { after, before, describe, it } from "node:test";

import { createApiHandler } from "../server/http-api.js";

describe("API HTTP local", () => {
  const token = "test-token";
  const sentMessages = [];
  let server;
  let baseUrl;

  const socket = {
    user: { id: "123@lid", name: "Takeshi", lid: "123@lid" },
    sendMessage: async (jid, payload) => {
      sentMessages.push({ jid, payload });

      return { key: { id: "test-id" } };
    },
  };

  const state = {
    connection: "open",
    lastDisconnect: null,
    startedAt: Date.now(),
    socketUser: null,
  };

  before(async () => {
    server = http.createServer(
      createApiHandler({
        token,
        getSocket: () => socket,
        getState: () => state,
      }),
    );

    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it("rechaza solicitudes sin token", async () => {
    const response = await fetch(`${baseUrl}/health`);

    assert.strictEqual(response.status, 401);
  });

  it("responde /health con token", async () => {
    const response = await fetch(`${baseUrl}/health`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();

    assert.strictEqual(response.status, 200);
    assert.strictEqual(data.ok, true);
  });

  it("envía texto por /send", async () => {
    const response = await fetch(`${baseUrl}/send`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ jid: "5511999999999", text: "hola" }),
    });
    const data = await response.json();

    assert.strictEqual(response.status, 200);
    assert.strictEqual(data.jid, "5511999999999@s.whatsapp.net");
    assert.deepStrictEqual(sentMessages.at(-1), {
      jid: "5511999999999@s.whatsapp.net",
      payload: { text: "hola" },
    });
  });
});
