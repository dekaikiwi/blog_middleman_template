import { bindings, defineConfig, triggers } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

const HOSTS = ["dekai.kiwi", "www.dekai.kiwi", "blog.dekai.kiwi"];

// `--mode staging` deploys a separate copy on workers.dev only.
// The default (production) mode takes over the live hostnames.
export default defineConfig(({ mode }) => {
  const staging = mode === "staging";
  return {
    worker: {
      name: staging ? "blog-staging" : "blog",
      entrypoint,
      compatibilityDate: "2026-12-01",
      assets: { htmlHandling: "none", notFoundHandling: "none", runWorkerFirst: true },
      env: { ASSETS: bindings.assets() },
      workersDev: staging,
      triggers: staging
        ? []
        : HOSTS.map((host) => triggers.fetch({ pattern: `${host}/*`, zone: "dekai.kiwi" })),
    },
  };
});
