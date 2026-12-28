import { siteOrigin } from "./src/shared/lib/site.ts";

type Assets = { fetch(request: Request): Promise<Response> };

export default {
  async fetch(request: Request, env: { ASSETS: Assets }) {
    const url = new URL(request.url);
    const canonical = new URL(siteOrigin);
    const productionHost =
      url.hostname === canonical.hostname || url.hostname === "bolerish-docs.myjeong19.workers.dev";
    if (productionHost && url.origin !== canonical.origin) {
      return Response.redirect(`${siteOrigin}${url.pathname}${url.search}`, 308);
    }
    const response = await env.ASSETS.fetch(request);
    if (!url.pathname.startsWith("/assets/") || !isBuiltFile(response)) return response;
    const cached = new Response(response.body, response);
    cached.headers.set("cache-control", "public, max-age=31536000, immutable");
    return cached;
  },
};

// Vite puts a content hash in every name under /assets/, so a built file never changes. A missing
// file gets the 404 page, which must keep revalidating: the file can appear while a deployment
// spreads. Revalidating a cached 404 page returns 304, so the status alone cannot tell them apart.
// A _headers rule would match both.
function isBuiltFile(response: Response) {
  const contentType = response.headers.get("content-type") ?? "text/html";
  return (response.ok || response.status === 304) && !contentType.startsWith("text/html");
}
