# Dew: principles

What Dew is and the rules every component follows. A new component is right when it follows all of them.

## What it is

Dew mixes two ideas: glass with a little depth that sits still, and gradient colour that appears only in motion. The result is meant to be its own language, not a copy of either source.

## Colour

1. **At rest, colour is the app's.** An app chooses one main colour (`--dew-accent`). A chosen, ticked or switched-on state wears that colour, flat. Everything else at rest is neutral.
2. **The gradient shows only during touch or motion.** It appears while something is pressed, dragged or changing, and it is gone when the element is still.
3. **The gradient is generated from the main colour.** Its hues are the main colour and the shades beside it on the colour wheel, worked out automatically. An app never picks gradient colours, and Dew has no fixed palette of its own.
4. **The gradient behaves like dye in water.** It appears inside the element at the point of touch, spreads from there and fades. It never starts at a border, never draws a ring, and never looks like metal or an oil sheen: few hues at once, clean and vivid, still subtle.

## Touch

5. **Everything you can tap bends.** Controls, tiles, rows, tags, toggles, fields, menu rows: the kind of element makes no difference. The user should feel they are handling the thing itself.
6. **Only the touched part bends.** The element's outline swells under the finger, follows the finger while it moves, then falls back past flat and settles. An element never answers a touch by scaling as a whole.
7. **A moving part bends what holds it.** A slider's track swells around its thumb; a bar swells around the thumb that slides along it.
8. **A part inside a control bends with the outside.** A toggle's knob, a slider's knob, the thumb of a slide bar, the lens on the chosen segment, the circle of a checklist row and a small button such as a search bar's clear button all swell under the finger together with the outline around them, so the control reads as one piece of liquid. A new component is not finished until every part of it that can be touched bends.
9. **Motion is subtle but visible.** A swell is a few pixels. It settles in under half a second with one small wobble.

## Two kinds of element

10. **Controls are glass.** They float over the page: translucent, with a thin rim of light and a soft shadow, a little depth, and they sit still.
11. **Content is flat.** Tiles, rows, tags and fields belong to the page: matte, no rim, no shadow. They bend under a touch exactly as glass does.
12. **A tile bends but shows no gradient.** A tile holds content, and colour over it competes with that content. Rows, tags and buttons inside content do bloom.
13. **Anything tappable is visible at rest.** A checklist row is a pill of its own, not bare text that only shows a shape when touched.
14. **A row slides aside to act.** Slide a row left or right and the action's colour and icon show in the space it leaves: one action each way, chosen by the app. Past a short way, letting go runs the action and the row leaves that way; short of it, the row springs back. The colour under the row has the row's own shape and bends in the same place by the same amount, so the two read as one piece that the row slides across. There are no buttons to rest open on.
15. **Panels over the page are glass.** A menu or popover pours out of its button like a drop: it grows from the corner nearest the button, stays joined to the button's side for a moment, then lets go and wobbles to rest. Sheets rise from the foot of the screen. Alerts and toasts arrive and settle with the same spring.

## Building

16. **No picture of the page is taken.** The bend is drawn on the element's own outline, so scrolling and text stay the browser's own and the cost on a phone stays low.
17. **Reduced motion is respected.** With the system setting on, elements do not swell or bloom.
18. **The folder stands alone.** It imports only React, every class starts with `dew-`, and every token starts with `--dew-`.
