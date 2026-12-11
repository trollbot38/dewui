import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// The site imports the library from source, so the playground always shows the code in this repo.
export default defineConfig({
  // GitHub Pages serves the site under the repo's name.
  base: process.env.DEW_BASE ?? "/",
  plugins: [react()],
  resolve: {
    alias: {
      "@trollbot38/dewui/dew.css": fileURLToPath(new URL("../src/dew.css", import.meta.url)),
      "@trollbot38/dewui": fileURLToPath(new URL("../src/index.ts", import.meta.url)),
    },
  },
  build: { outDir: "dist", emptyOutDir: true },
});
