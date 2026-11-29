import assert from "node:assert";
import { describe, it } from "node:test";

import { getDownloadUrl } from "../services/yosoyyo-api.js";

describe("YOSOYYO API helpers", () => {
  it("encuentra URLs en las formas habituales de respuesta", () => {
    assert.strictEqual(
      getDownloadUrl({ links: { HD: "https://x/a.mp4", SD: "https://x/b.mp4" } }),
      "https://x/a.mp4",
    );
    assert.strictEqual(
      getDownloadUrl({ results: [{ download: "https://x/c.mp3" }] }),
      "https://x/c.mp3",
    );
    assert.strictEqual(
      getDownloadUrl({ media: [{ type: "video", url: "https://x/d.mp4" }] }),
      "https://x/d.mp4",
    );
  });

  it("respeta la clave preferida para audio y video", () => {
    const data = {
      download: {
        video: "https://x/video.mp4",
        audio: "https://x/audio.mp3",
      },
    };

    assert.strictEqual(getDownloadUrl(data, "video"), "https://x/video.mp4");
    assert.strictEqual(getDownloadUrl(data, "audio"), "https://x/audio.mp3");
  });

  it("devuelve null cuando no hay URL de descarga", () => {
    assert.strictEqual(getDownloadUrl({ title: "sin url" }), null);
  });
});
