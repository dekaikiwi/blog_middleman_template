import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

// Middleman writes the site to build/. Vite copies it as is.
export default defineConfig({ publicDir: "build", plugins: [cloudflare()] });
