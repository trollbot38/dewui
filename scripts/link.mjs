#!/usr/bin/env node
// Try a Dew change inside an app before any release: builds Dew and copies the build into the app's installed copy.
//   npm run link -- <app folder>            build once and copy
//   npm run link -- <app folder> --watch    rebuild and copy on every change in src/
// A running `next dev` (Turbopack) picks the copy up within about 2 s. A webpack build caches packages by version:
// delete the app's .next/cache/webpack before `next build`. To go back to the released version, run `npm ci` in the app.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, rmSync, watch } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const [app, flag] = process.argv.slice(2);
const target = app && join(resolve(app), "node_modules", "@trollbot38", "dewui");
if (!target || !existsSync(target)) {
  console.error("usage: npm run link -- <app folder with @trollbot38/dewui installed> [--watch]");
  process.exit(2);
}

function push() {
  const started = Date.now();
  const build = spawnSync("npm", ["run", "-s", "build"], { cwd: root, stdio: "inherit" });
  if (build.status !== 0) return console.error("build failed; the app keeps its last copy");
  rmSync(join(target, "dist"), { recursive: true, force: true });
  cpSync(join(root, "dist"), join(target, "dist"), { recursive: true });
  console.log(`linked into ${target} in ${Date.now() - started} ms`);
}

push();
if (flag === "--watch") {
  let timer;
  watch(join(root, "src"), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(push, 100);
  });
  console.log("watching src/ (Ctrl+C to stop)");
}
