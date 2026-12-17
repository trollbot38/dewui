# Dew: guide for agents

Dew is a design language where everything you touch bends like liquid. It ships as one React package, `@trollbot38/dewui`, and one stylesheet. This file is the whole guide: how to use Dew in an app, how to change Dew itself, and how to prove a change is right. The rules it enforces are in [PRINCIPLES.md](PRINCIPLES.md); every component is listed with its props in [docs/components.md](docs/components.md) and, for programs, [docs/components.json](docs/components.json).

## Use Dew in an app

```bash
npm install @trollbot38/dewui
```

```tsx
import { DewRoot, DewButton } from "@trollbot38/dewui";
import "@trollbot38/dewui/dew.css"; // once, anywhere

export function App() {
  return (
    <DewRoot accent="#2f7cf6" theme="auto">
      <DewButton tone="accent" onClick={save}>Save</DewButton>
    </DewRoot>
  );
}
```

Rules for app code:

- **Everything sits inside one `DewRoot`.** It carries the tokens. A component outside it has no colours and no springs.
- **Set the colour once, on `DewRoot`.** `accent` is the app's main colour. Never pick gradient colours; Dew works them out from the accent (`--dew-c1` to `--dew-c4`).
- **Choose the kind by where the thing lives.** Something that floats over the page (a toolbar button, a tab bar, a search bar, a menu) is a control: `DewButton`, `DewSegmented`, `DewSearch`, `DewMenu`. Something that is part of the page (a tile, a list row, a tag, a form field) is content: `DewContent`, `DewCheckRow`, `DewChip`, `DewField`.
- **A colour's meaning belongs to the app, not to Dew.** Dew knows the app's accent and a danger colour, nothing else. An app that wants its own colour for an action (green for archive, say) passes it in, such as a swipe action's `color`. Never add a named colour or tone to Dew for one app's meaning.
- **One accent button per screen.** `tone="accent"` marks the action that matters.
- **Icons are yours.** Pass any React icon as children; Dew sizes `svg` elements inside its components.
- **Panels render in place.** `DewMenu`, `DewPopover`, `DewSheet`, `DewAlert` and `DewToast` are not portalled. Keep them inside `DewRoot`, and away from ancestors that clip (`overflow: hidden`) or have a `transform` or `filter`.
- **Never put `filter`, `opacity` below 1, `mask` or `clip-path` on an ancestor of glass.** Each of those stops the glass from blurring what is behind it.
- **Tests:** the package ships ES modules and CommonJS, so Jest loads it as it is. Where there is no screen (jsdom), the components render and nothing moves.
- **Server rendering:** the package is client code (`"use client"` is in the bundle). Import it from server components freely.
- **No wrapper styles needed.** Do not restyle `dew-*` classes from the app. To change a look, change a token on `DewRoot` (`style={{ "--dew-surface": "#fff" }}`).

### An app that already exists

An app built from its own buttons, or from another component library, does not need a rewrite to get the liquid touch:

- `<DewRoot adopt>` bends every `button`, `a[href]` and tappable role inside it (`adoptTouches(element)` does the same for any element, such as `document.body` when the app uses portals; then put `class="dew"` and `data-theme` on that element yourself).
- While an element is touched, Dew gives it a body cut to the liquid outline, wearing the element's own background and border. At rest nothing is added to the page.
- `data-dew="off"` leaves an element and everything inside it alone. `data-dew="on"` adds an element that has no button role.
- `data-dew="group"` on a container makes it the one shape that bends for every button inside it (a pill of toolbar buttons).
- A panel from another library (a Radix or Headless UI menu) pours out of its button with the `dew-pour` animation: set `transform-origin` to the corner at the button, run `animation: dew-pour 720ms linear both` when it opens and `dew-pour-back` when it shuts.
- An element of the app's own with a picture (a tile that is a link) bends through `useGlass`: give the element class `dew-bend` and a border radius, spread the hook's `ref` and `handlers` on it, and put the picture inside a child with class `dew-glass`, which is the body that swells. Text on top of it goes beside that child, not inside it.
- An element with `overflow: hidden` round a picture keeps its edge still. Build a tile with `DewContent` and `cover`.
- Parts inside an element (a switch's knob, a tick circle) need the Dew component: `DewSwitch`, `DewSegmented`, `DewSlider`, and `DewCheck`, which also swells inside a row that `adopt` bends.
- `theme="class"` on `DewRoot` follows a `dark` class on an element around it (Tailwind's way).

Tokens an app may set on `DewRoot`: `--dew-accent`, `--dew-on-accent`, `--dew-danger`, `--dew-page`, `--dew-surface`, `--dew-ink`, `--dew-ink-2`.

## Work on Dew itself

```bash
npm install
npm run dev        # the playground and docs at http://localhost:3001
npm run check      # everything CI runs: types, docs, build, site, bend audit
npm run link -- <app folder> [--watch]   # try a change inside an app that uses Dew, with no release
```

Try a change in an app with `npm run link`, never a release per tweak: a release takes minutes to reach npm, a link about 2 s to reach the app's running `next dev`. Release once, when the change is done, and install that version in the app.

| Path | What it is |
| --- | --- |
| `src/dew.css` | Every style and token. Classes start with `dew-`, tokens with `--dew-`. |
| `src/shape.ts` | The maths: `outline()` draws a rounded box whose edge swells near a point; `stepSpring()` advances a spring. |
| `src/glass.ts` | `useGlass`: the hook that makes an element bend under a finger. |
| `src/adopt.ts` | `adoptTouches`: bends plain elements that are not Dew components. |
| `src/controls.tsx`, `content.tsx`, `fields.tsx`, `overlays.tsx`, `swipe.tsx`, `more.tsx`, `root.tsx` | The components. |
| `src/index.ts` | The public API. |
| `docs/components.json` | The one place a component is described. `npm run docs` writes `docs/components.md`, `llms.txt` and `llms-full.txt` from it. |
| `site/` | The playground and docs site (Vite). `site/src/Playground.tsx` shows every component. |
| `scripts/audit.mjs` | The bend audit. |
| `.github/workflows/` | `ci.yml` runs `npm run check`; `pages.yml` puts the site on GitHub Pages; `release.yml` cuts a release when a tag `v*` is pushed (bump `version` in package.json first): the package goes to npm as `@trollbot38/dewui` through npm's trusted publishing, with no token. |

### How the bend works

An element that bends has a body, a child with class `dew-glass`, that is 14px (`PAD`) larger than the element on every side and is cut back to the element's shape with `clip-path: path(...)`. `useGlass` redraws that path every frame while a finger is down: the rounded box, with each point of its edge pushed outward by a bell of its distance to the finger. The height of the swell and its reach ride two springs that are out of step, which is what reads as liquid. Nothing copies or redraws the page.

- A **control** renders `<DewGlass />`: the blur of the page (`dew-back`), the body (`dew-glass`) and the rim (`dew-rim`).
- **Content** renders only a `dew-glass` body with a flat fill (`--dew-fill`).
- A **part inside** an element that can be touched (a knob, the lens on a chosen segment, a tick circle) carries class `dew-inner`. It is also 14px larger than it looks on every side and cut back with `clip-path: inset(14px round 999px)` in CSS; `useGlass` on the element around it gives it the same swell.

### Add or change a component

1. Read [PRINCIPLES.md](PRINCIPLES.md). The two rules most often broken: every part that can be touched bends, and the gradient shows only during touch or motion.
2. Build it on `useGlass`. Do not answer a touch with `scale` on the whole element. Do not start a gradient at a border.
3. Export it from `src/index.ts` with the `Dew` prefix.
4. Describe it in `docs/components.json` (summary, every prop, one example), then run `npm run docs`.
5. Add it to `site/src/Playground.tsx`, so it can be tried and so the audit sees it.
6. Run `npm run check`. It fails if a touchable part does not bend, if the docs are stale, or if the registry and the exports disagree.
7. If the change makes or alters a rule, edit PRINCIPLES.md in the same change. Write the rule as it stands now, not as a history.

### The bend audit

`npm run audit` opens the built site in a headless browser and, for every element a user can touch (buttons, switches, sliders, checkboxes, inputs, tabs, menu items):

- finds the element that bends for it (the nearest `useGlass` host),
- presses it, and checks that the host's outline changed while the finger was down,
- checks that any `dew-inner` part under the finger changed too.

A component that is not in the playground is not audited, so step 5 above is not optional.

## Conventions

- TypeScript, React 19, no other runtime dependency.
- Comments say why. Each exported component has a one-paragraph doc comment that says what the user sees.
- Reduced motion: with the system setting on, nothing swells or blooms. Keep that working.
- Docs and comments use plain words. Say what a thing is the first time it is named.
