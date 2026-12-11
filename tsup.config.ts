import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  // Types come from tsc (see the build script): TypeScript 7 has no compiler API for a bundler to use.
  dts: false,
  clean: true,
  external: ["react", "react-dom"],
  // Every component handles touch, so the whole bundle is client code for frameworks that split server and client.
  banner: { js: '"use client";' },
});
