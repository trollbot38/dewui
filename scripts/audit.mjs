// The bend audit: proves that everything a user can touch on the site bends under a finger.
//   npm run site && npm run audit
// It serves site/dist, opens it in a headless browser at phone size, and for each touchable element:
//   1. finds the element that bends for it (the nearest one holding a `.dew-glass` body, or a slider),
//   2. presses it and checks that the outline changed while the finger was down,
//   3. checks that a `.dew-inner` part under the finger changed too.
// A touchable element with nothing to bend for it, or whose outline stays still, fails the audit.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const dist = fileURLToPath(new URL("../site/dist", import.meta.url));
if (!existsSync(join(dist, "index.html"))) {
  console.error("site/dist is missing: run `npm run site` first");
  process.exit(1);
}

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".txt": "text/plain" };
const server = createServer((req, res) => {
  const path = join(dist, decodeURIComponent(new URL(req.url, "http://x").pathname));
  const file = existsSync(path) && statSync(path).isFile() ? path : join(dist, "index.html");
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const url = `http://127.0.0.1:${server.address().port}/`;

const TOUCHABLE =
  "button, a.plain, [role=button], [role=switch], [role=slider], [role=checkbox], [role=tab], [role=menuitem], [role=menuitemradio], input, textarea";

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true })).newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(`page error: ${e.message}`));
page.on("console", (m) => m.type() === "error" && errors.push(`console error: ${m.text()}`));

const failures = [];
let pressed = 0;

// What an element's bend looks like right now: the outline of the element that bends for it, and of its inner parts.
const read = (el) =>
  el.evaluate((node) => {
    const host = node.closest(".dew-slider") ?? [node, ...(function* () { let p = node.parentElement; while (p) { yield p; p = p.parentElement; } })()].find((n) => n.querySelector?.(":scope > .dew-glass"));
    // A plain element under a root with `adopt` gets its body only while it is touched.
    if (!host && node.closest("[data-dew-adopt]")) return { outline: (node.closest('[data-dew="group"]') ?? node).querySelector(":scope > .dew-adopt")?.style.clipPath ?? "at rest", inner: [] };
    if (!host) return null;
    const body = host.querySelector(":scope > .dew-glass");
    const outline = host.matches(".dew-slider") ? host.querySelector("path")?.getAttribute("d") : body?.style.clipPath;
    return {
      outline: outline ?? "",
      inner: [...host.querySelectorAll(".dew-inner, .dew-knob")].map((p) => p.style.clipPath),
    };
  });

const name = (el) =>
  el.evaluate((n) => `${n.tagName.toLowerCase()}${n.className ? "." + String(n.className).split(" ").join(".") : ""} "${(n.getAttribute("aria-label") ?? n.textContent ?? "").trim().slice(0, 30)}"`);

// A press can end as a tap and open a sheet, an alert or a menu over the page: close it before the next element.
async function closePanels() {
  for (let i = 0; i < 3 && (await page.locator(".dew-over[data-open], .dew-pop[data-open]").count()); i++) {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(200);
    const answer = page.locator(".dew-over[data-open] .dew-alert button").first();
    if (await answer.count()) await answer.click();
    await page.waitForTimeout(350);
  }
}

async function auditView(hash) {
  await page.goto(url + hash, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  const all = await page.locator(`.dew :is(${TOUCHABLE})`).all();
  for (const el of all) {
    const label = `${hash || "#/"} ${await name(el)}`;
    // 1. Something must bend for it, even when it is inside a closed panel.
    if ((await read(el)) === null) {
      failures.push(`${label}: nothing bends for it (no element with a .dew-glass body around it)`);
      continue;
    }
    if (await el.evaluate((n) => !!n.closest("[inert]") || n.disabled)) continue;
    await el.evaluate((n) => n.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(120);
    const box = await el.boundingBox();
    if (!box) continue;
    // Press a little off centre: a touch dead centre of a circle swells it evenly, which is harder to tell apart.
    const x = box.x + box.width * 0.35;
    const y = box.y + box.height * 0.6;
    if (!(await el.evaluate((n, [px, py]) => { const top = document.elementFromPoint(px, py); return !!top && (n.contains(top) || top.contains(n) || !!top.closest(".dew-ctl, .dew-cnt, .dew-seg, .dew-switch, .dew-search, .dew-slide, .dew-slider, .plain")?.contains(n)); }, [x, y]))) {
      failures.push(`${label}: something covers it, so it could not be pressed`);
      continue;
    }
    const before = await read(el);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.waitForTimeout(170);
    const during = await read(el);
    // Leave before letting go, so the press does not also click.
    await page.mouse.move(1, 1, { steps: 2 });
    await page.mouse.up();
    await page.waitForTimeout(260);
    await closePanels();
    pressed++;
    if (!during || during.outline === before.outline) failures.push(`${label}: its outline did not change while pressed`);
    // A part inside the element must bend when the finger is on it.
    const hit = await el.evaluate(
      (n, [px, py]) =>
        [...n.querySelectorAll(".dew-inner, .dew-knob")].some((part) => {
          const r = part.getBoundingClientRect();
          return px > r.left + 14 && px < r.right - 14 && py > r.top + 14 && py < r.bottom - 14;
        }),
      [x, y]
    );
    if (hit && during && during.inner.every((v, i) => v === before.inner[i])) failures.push(`${label}: the part inside it did not bend`);
  }
}

await auditView("");
// Open each panel, so the rows inside can be pressed.
for (const trigger of await page.locator(".dew-pop > .dew-ctl").all()) {
  await trigger.evaluate((n) => n.scrollIntoView({ block: "center" }));
  await trigger.click();
  await page.waitForTimeout(700);
  for (const item of await trigger.locator("xpath=..").locator("[role=menuitem], [role=menuitemradio]").all()) {
    const before = await read(item);
    const box = await item.boundingBox();
    if (!box || !before) continue;
    await page.mouse.move(box.x + box.width * 0.35, box.y + box.height * 0.6);
    await page.mouse.down();
    await page.waitForTimeout(170);
    const during = await read(item);
    await page.mouse.move(1, 1, { steps: 2 });
    await page.mouse.up();
    await page.waitForTimeout(200);
    pressed++;
    if (during.outline === before.outline) failures.push(`menu row ${await name(item)}: its outline did not change while pressed`);
  }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(250);
}
await auditView("#/docs");

await browser.close();
server.close();

for (const line of [...errors, ...failures]) console.error(line);
console.log(`bend audit: pressed ${pressed} elements, ${failures.length} failed, ${errors.length} page errors`);
process.exit(failures.length || errors.length ? 1 : 0);
