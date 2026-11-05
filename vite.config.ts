import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/** Local dev only: serve /api/* from api/index.ts so `npm run dev` runs the full stack (Vercel does this in production). */
function localApi(): Plugin {
  return {
    name: "local-api",
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith("/api/")) return next();
        try {
          const api = await server.ssrLoadModule("/api/index.ts");
          const chunks: Buffer[] = [];
          for await (const c of req) chunks.push(c as Buffer);
          const request = new Request(`http://${req.headers.host}${req.url}`, {
            method: req.method,
            headers: req.headers as Record<string, string>,
            body: chunks.length ? Buffer.concat(chunks) : undefined,
          });
          const fn = api[req.method ?? "GET"];
          const response: Response = fn ? await fn(request) : new Response(null, { status: 405 });
          res.statusCode = response.status;
          response.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (e) {
          next(e);
        }
      });
    },
  };
}

// Security headers live in vercel.json; `vite preview` applies the same ones so they can be tested locally.
const securityHeaders = Object.fromEntries(
  (JSON.parse(readFileSync(new URL("./vercel.json", import.meta.url), "utf8")).headers as { source: string; headers: { key: string; value: string }[] }[])
    .find((h) => h.source === "/(.*)")!
    .headers.map((h) => [h.key, h.value]),
);

export default defineConfig(({ mode }) => {
  // Make .env.local (DATABASE_URL, ADMIN_PASSWORD, …) available to the local API.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
  return {
    plugins: [react(), tailwindcss(), localApi()],
    // `API_PROXY=http://localhost:5173 vite preview` tests the production build (with its headers) against a running dev API.
    preview: { headers: securityHeaders, proxy: process.env.API_PROXY ? { "/api": { target: process.env.API_PROXY, changeOrigin: false } } : undefined },
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
  };
});
