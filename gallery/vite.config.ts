import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const at = (path: string) => new URL(path, import.meta.url).pathname;

export default defineConfig({
  // Relative, so that the built gallery works in any folder, as on GitHub Pages under /helium/.
  base: "./",
  plugins: [react()],
  publicDir: at("../src/static"),
  resolve: { alias: { "@wk-j/helium": at("../src/index.ts") } },
  // No page in the style of helium needs inline or data: resources, so the strictest policy can be used. The gallery shows that it holds.
  build: { assetsInlineLimit: 0, modulePreload: { polyfill: false } },
});
