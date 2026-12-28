import assert from "node:assert/strict";
import test from "node:test";

import worker from "./worker.ts";

test("production aliases redirect permanently and preserve the path and query", async () => {
  for (const origin of [
    "http://ui.bolerish.com",
    "http://bolerish-docs.myjeong19.workers.dev",
    "https://bolerish-docs.myjeong19.workers.dev",
  ]) {
    for (const path of ["/", "/docs/components/button/ko?colorMode=dark&density=compact"]) {
      const response = await worker.fetch(new Request(`${origin}${path}`), {
        ASSETS: { fetch: async () => assert.fail("Aliases must not serve duplicate assets") },
      });
      assert.equal(response.status, 308);
      assert.equal(response.headers.get("location"), `https://ui.bolerish.com${path}`);
    }
  }
});

test("canonical, development and unrelated hosts pass the original request to assets", async () => {
  for (const origin of [
    "https://ui.bolerish.com",
    "http://127.0.0.1:3005",
    "http://localhost:3000",
    "https://ui.bolerish.com.example.org",
  ]) {
    const request = new Request(`${origin}/unknown?test=1`);
    const response = new Response("Not found", { status: 404 });
    const result = await worker.fetch(request, {
      ASSETS: {
        fetch: async (received) => {
          assert.equal(received, request);
          return response;
        },
      },
    });
    assert.equal(result, response);
  }
});

test("built files become immutable and fonts stay fresh for a week", async () => {
  const immutable = "public, max-age=31536000, immutable";
  const revalidate = "public, max-age=0, must-revalidate";
  // Font names carry no content hash, so a browser must ask again at some point.
  const week = "public, max-age=604800";
  for (const [path, status, contentType, expected] of [
    ["/fonts/geist-mono/GeistMono-Medium.woff2", 200, "font/woff2", week],
    ["/fonts/geist-mono/GeistMono-Medium.woff2", 304, "font/woff2", week],
    ["/fonts/removed.woff2", 404, "text/html; charset=utf-8", revalidate],
    ["/fonts/fonts.css", 200, "text/css; charset=utf-8", revalidate],
    ["/assets/index-DHvc9vKn.js", 200, "text/javascript", immutable],
    ["/assets/index-CSJCxQaE.css", 304, "text/css; charset=utf-8", immutable],
    // A missing file returns the 404 page, and 304 when a browser revalidates that page.
    ["/assets/removed-AAAAAAAA.js", 404, "text/html; charset=utf-8", revalidate],
    ["/assets/removed-AAAAAAAA.js", 304, "text/html; charset=utf-8", revalidate],
    ["/assets/index-DHvc9vKn.js", 304, null, revalidate],
    ["/assets/index-DHvc9vKn.js", 500, "text/plain", revalidate],
    ["/", 200, "text/html", revalidate],
    ["/search.en.json", 200, "application/json", revalidate],
    ["/docs/assets/diagram.png", 200, "image/png", revalidate],
  ] as const) {
    const headers = new Headers({ "cache-control": revalidate, etag: '"hash"' });
    if (contentType) headers.set("content-type", contentType);
    const body = status === 304 ? null : "content";
    const response = await worker.fetch(new Request(`https://ui.bolerish.com${path}`), {
      ASSETS: { fetch: async () => new Response(body, { status, headers }) },
    });
    const label = `${path} ${status}`;
    assert.equal(response.headers.get("cache-control"), expected, label);
    assert.equal(response.status, status, label);
    assert.equal(response.headers.get("etag"), '"hash"', label);
    assert.equal(await response.text(), body ?? "", label);
  }
});
