import { env } from "cloudflare:workers";

// Serves the Middleman build the way config.ru did on Dokku, so old links keep
// working: /about and /about.html both return the page, without a redirect.
const SUFFIXES = ["", ".html", "index.html", "/index.html"];
const HSTS = "max-age=15724800; includeSubdomains";

function plain(status: number, body: string): Response {
  return new Response(body, { status, headers: { "Content-Type": "text/html" } });
}

async function serve(request: Request, url: URL): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return plain(405, "Method Not Allowed");
  }
  for (const suffix of SUFFIXES) {
    const target = new URL(url);
    target.pathname += suffix;
    const response = await env.ASSETS.fetch(new Request(target, request));
    if (response.status !== 404) return response;
  }
  return plain(404, "404 - page not found");
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (url.protocol === "http:" && !local) {
      url.protocol = "https:";
      return Response.redirect(url.href, 301);
    }
    const response = await serve(request, url);
    const headers = new Headers(response.headers);
    headers.set("Strict-Transport-Security", HSTS);
    if (!headers.has("Content-Type")) headers.set("Content-Type", "application/octet-stream");
    return new Response(response.body, { status: response.status, headers });
  },
} satisfies ExportedHandler;
