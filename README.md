# Dew

**Everything you touch bends like liquid.**

Dew is a design language and a React component library. Press a button and only the part under your finger swells, then settles back with a small wobble. A slider's track swells around its knob. A menu pours out of its button like a drop. At rest everything wears one colour, the one your app chooses; a gradient worked out from that colour shows only while something is touched or moving.

**[Try it: trollbot38.github.io/dewui](https://trollbot38.github.io/dewui/)**

## Install

```bash
npm install https://github.com/trollbot38/dewui/releases/latest/download/dewui.tgz
```

The package is attached to each [release](https://github.com/trollbot38/dewui/releases). It installs under the name `dewui`.

```tsx
import { DewRoot, DewButton } from "dewui";
import "dewui/dew.css";

export function App() {
  return (
    <DewRoot accent="#2f7cf6" theme="auto">
      <DewButton tone="accent">Save</DewButton>
    </DewRoot>
  );
}
```

`accent` is your app's main colour. That is the only colour you choose.

## What is in it

- **Controls**, glass that floats over the page: `DewButton`, `DewGroup`, `DewSegmented` (also the tab bar), `DewSwitch`, `DewSlider`, `DewSlideToConfirm`, `DewSearch`.
- **Content**, flat and part of the page: `DewContent` (tile, row, tinted button, chip), `DewCheckRow`, `DewSwipeRow`, `DewChip`, `DewField`, `DewTextArea`, `DewCalendar`, `DewAccordion`.
- **Panels**, glass over the page: `DewMenu`, `DewSelect`, `DewPopover`, `DewSheet`, `DewAlert`.
- **Feedback**: `DewToast`, `DewTooltip`, `DewProgress`, `DewSpinner`, `DewSkeleton`, `DewBadge`.
- **`useGlass`**, the hook that makes an element of your own bend.
- **`adopt`**: one prop on `DewRoot` that bends every plain button and link in an app that already exists.

Every component, with its props and an example: [docs/components.md](docs/components.md).

## The idea

1. **At rest, colour is the app's.** A chosen, ticked or switched-on state is your main colour, flat.
2. **The gradient shows only during touch or motion**, and it is generated from your main colour.
3. **Everything you can tap bends**, and only where it is touched.
4. **Controls are glass, content is flat.** Both bend the same way.

All the rules: [PRINCIPLES.md](PRINCIPLES.md).

## Built for agents

The repo is written to be read by an AI coding agent first.

- [AGENTS.md](AGENTS.md): how to use Dew in an app, how to add a component, and how to prove it bends.
- [llms.txt](llms.txt) and [llms-full.txt](llms-full.txt): the map, and everything in one file.
- [docs/components.json](docs/components.json): every component and prop, for programs. It is also exported as `dewui/components.json`.
- `npm run check`: types, docs in step with the code, both builds, and the **bend audit**, which presses every touchable element in a headless browser and fails if one does not bend.

## How it works

The bend is drawn on the element's own outline. Each element's body is a little larger than the element and cut back to its shape with a CSS `clip-path`; while a finger is down, the path is redrawn every frame with a swell at the finger, on two springs that are out of step. Nothing takes a picture of the page, so scrolling and text stay the browser's own, and it stays light on a phone. It needs a browser with `clip-path: path()`, `linear()` easing and relative colours (`oklch(from ...)`): current Chrome, Safari and Firefox.

## Develop

```bash
npm install
npm run dev     # playground and docs at http://localhost:3001
npm run check   # everything CI runs
```

## Licence

MIT
