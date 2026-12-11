// Builds the written docs from docs/components.json, the one place a component is described.
//   node scripts/docs.mjs          write docs/components.md, llms.txt, llms-full.txt and the site's copies
//   node scripts/docs.mjs --check  fail if those files are stale, or if the registry and src/index.ts disagree
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("..", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const reg = JSON.parse(read("docs/components.json"));
const check = process.argv.includes("--check");
const problems = [];

// The registry and the code must name the same things.
const exported = [...read("src/index.ts").matchAll(/\b(?:as )?(Dew[A-Z]\w+|useGlass|adoptTouches)\b/g)]
  .map((m) => m[1])
  .filter((n) => !/(Props|Option|Item|Action)$/.test(n) && n !== "DewGlass");
const described = reg.components.map((c) => c.name);
for (const n of new Set(exported)) if (!described.includes(n)) problems.push(`src/index.ts exports ${n}, but docs/components.json does not describe it`);
for (const n of described) if (!exported.includes(n)) problems.push(`docs/components.json describes ${n}, but src/index.ts does not export it`);

const propTable = (c) =>
  c.props.length
    ? [
        "| Prop | Type | Default | What it does |",
        "| --- | --- | --- | --- |",
        ...c.props.map(
          (p) =>
            `| \`${p.name}\`${p.required ? " (required)" : ""} | \`${p.type.replaceAll("|", "\\|")}\` | ${p.default ? `\`${p.default}\`` : ""} | ${p.description} |`
        ),
      ].join("\n")
    : "No props.";

const section = (c) => `### ${c.name}\n\n${c.summary}\n\n${propTable(c)}\n\n\`\`\`tsx\n${c.example}\n\`\`\`\n`;

const byKind = Object.keys(reg.kinds).map((k) => [k, reg.components.filter((c) => c.kind === k)]);

const componentsMd = [
  "# Components",
  "",
  "Generated from `docs/components.json` by `npm run docs`. Edit the JSON, not this file.",
  "",
  "```tsx",
  reg.import,
  "```",
  "",
  ...byKind.flatMap(([k, list]) => [`## ${k[0].toUpperCase()}${k.slice(1)}`, "", reg.kinds[k], "", ...list.map(section)]),
].join("\n");

const llms = [
  "# Dew",
  "",
  "> A design language where everything you touch bends like liquid. React components and one stylesheet (`@trollbot38/dewui`). At rest, colour is the app's one main colour; a gradient worked out from that colour shows only during touch or motion.",
  "",
  "Wrap the app in `DewRoot`, import `@trollbot38/dewui/dew.css` once, and use the components below. Read AGENTS.md before writing a new component: every part that can be touched must bend.",
  "",
  "## Docs",
  "",
  "- [AGENTS.md](AGENTS.md): how to use Dew in an app, how to build a new component, and how to prove it bends",
  "- [PRINCIPLES.md](PRINCIPLES.md): the rules every component follows",
  "- [docs/components.md](docs/components.md): every component with its props and an example",
  "- [docs/components.json](docs/components.json): the same, for programs",
  "",
  "## Components",
  "",
  ...byKind.flatMap(([k, list]) => [`### ${k}`, "", ...list.map((c) => `- \`${c.name}\`: ${c.summary}`), ""]),
].join("\n");

const full = [llms, "---", "", read("AGENTS.md"), "---", "", read("PRINCIPLES.md"), "---", "", componentsMd].join("\n");

const out = {
  "docs/components.md": componentsMd,
  "llms.txt": llms,
  "llms-full.txt": full,
  "site/public/llms.txt": llms,
  "site/public/llms-full.txt": full,
  "site/public/components.json": JSON.stringify(reg, null, 2) + "\n",
};

for (const [p, text] of Object.entries(out)) {
  if (check) {
    let now = "";
    try {
      now = read(p);
    } catch {}
    if (now !== text) problems.push(`${p} is stale: run \`npm run docs\``);
  } else {
    mkdirSync(new URL(p.split("/").slice(0, -1).join("/") + "/", root), { recursive: true });
    writeFileSync(new URL(p, root), text);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(check ? "docs are current" : `wrote ${Object.keys(out).length} files`);
