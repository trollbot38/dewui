# Components

Generated from `docs/components.json` by `npm run docs`. Edit the JSON, not this file.

```tsx
import { DewRoot, DewButton } from "@trollbot38/dewui";
import "@trollbot38/dewui/dew.css";
```

## Foundation

What every app needs first.

### DewRoot

The wrapper every Dew component must sit inside. It carries the tokens and sets the page's colours.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `accent` | `string` | `"#e5484d"` | The app's main colour, any CSS colour. Every gradient is worked out from it. |
| `onAccent` | `string` | `"#fff"` | Colour of text and icons on top of the accent. |
| `theme` | `"light" \| "dark" \| "auto" \| "class"` | `"auto"` | `auto` follows the system. `class` is dark when an element around it has the class `dark` (Tailwind's way). |
| `adopt` | `boolean` | `false` | Also bend every plain button, link and tappable role inside it. For an app that is not built from Dew components. |
| `...rest` | `HTMLAttributes<HTMLDivElement>` |  | Spread on the wrapper div. |

```tsx
<DewRoot accent="#2f7cf6" theme="auto">
  <App />
</DewRoot>
```

### useGlass

The hook that makes an element of your own bend. Spread `handlers` and set `ref` on the element, and give it class `dew-bend` and a border radius; give it a `.dew-glass` child for its body (or render `<DewGlass />` for full glass with blur and rim). Mark a touchable part inside it with class `dew-inner` (sized 14px larger all round, see AGENTS.md).

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `gel` | `boolean` | `false` | The whole element also leans a few px after a finger that drags away. |
| `extra` | `RefObject<Bump[]>` |  | More swells to draw on the outline. Call the returned `draw` after changing them. |

```tsx
function Pill({ children }: { children: ReactNode }) {
  const glass = useGlass<HTMLButtonElement>();
  return (
    <button ref={glass.ref} {...glass.handlers} className="dew-ctl">
      <DewGlass />
      <span className="dew-label">{children}</span>
    </button>
  );
}
```

### adoptTouches

What `adopt` on `DewRoot` runs: makes every button, link and tappable role under an element bend, without changing how it is built. Use it directly when `.dew` sits on `<body>` (an app with portals). While an element is touched it gets a body cut to the liquid outline, wearing the element's own background and border; at rest nothing is added. `data-dew="off"` leaves an element and all inside it alone, `data-dew="on"` adds one, and `data-dew="group"` makes an element the one shape that bends for every button inside it. A `DewCheck` inside an adopted row swells when the finger is near it. Returns a function that stops it.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `root` (required) | `HTMLElement` |  | The element to listen under. It must be, or sit inside, an element with class `dew`. |

```tsx
useEffect(() => adoptTouches(document.body), []);
```

## Control

Glass that floats over the page: translucent, a thin rim of light, a soft shadow.

### DewButton

A glass button. Its outline swells where the finger lands and it leans after a finger that drags away.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `tone` | `"glass" \| "accent"` | `"glass"` | `accent` marks the one action that matters on the screen. |
| `shape` | `"pill" \| "round"` | `"pill"` | `round` is an icon alone; give it an `aria-label`. |
| `size` | `"md" \| "lg"` | `"md"` | 44px or 56px tall. |
| `...rest` | `ButtonHTMLAttributes<HTMLButtonElement>` |  | `onClick`, `disabled`, `aria-*` and so on. |

```tsx
<DewButton tone="accent" onClick={save}>Save</DewButton>
<DewButton shape="round" aria-label="Back"><ChevronLeft /></DewButton>
```

### DewGroup

Buttons that share one row, such as a stepper.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | Accessible name of the group. |
| `children` (required) | `ReactNode` |  | `DewButton`s. |

```tsx
<DewGroup label="Servings">
  <DewButton aria-label="Fewer"><Minus /></DewButton>
  <DewButton>4 servings</DewButton>
  <DewButton aria-label="More"><Plus /></DewButton>
</DewGroup>
```

### DewSegmented

One choice out of a few. A lens marks the choice, stretches as it travels, and bends with the bar under a touch. Also the tab bar at the foot of a screen.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `options` (required) | `{ value: T; label: ReactNode; icon?: ReactNode }[]` |  | The choices, in order. |
| `value` (required) | `T` |  | The chosen value. |
| `onChange` (required) | `(value: T) => void` |  | Called with the new value. |
| `variant` | `"glass" \| "bar" \| "flat"` | `"glass"` | `bar` is the tall form with icons for a tab bar; `flat` sits inside content. |
| `label` | `string` |  | Accessible name. |

```tsx
<DewSegmented
  label="Recipes shown"
  value={scope}
  onChange={setScope}
  options={[
    { value: "all", label: "All" },
    { value: "favorites", label: "Favorites" },
  ]}
/>
```

### DewSwitch

On or off. On is the accent, flat. The track and the knob swell together under the finger.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `checked` (required) | `boolean` |  | On or off. |
| `onChange` (required) | `(checked: boolean) => void` |  | Called with the new state. |
| `label` | `string` |  | Accessible name. Leave out when `aria-labelledby` points at visible text. |
| `...rest` | `ButtonHTMLAttributes<HTMLButtonElement>` |  | `disabled`, `aria-labelledby`, `className` and so on. |

```tsx
<DewSwitch label="Reminders" checked={on} onChange={setOn} />
```

### DewSlider

A value on a line. The track swells around the knob while it is held, and the knob's trailing end draws out as it moves.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` (required) | `number` |  | The current value. |
| `onChange` (required) | `(value: number) => void` |  | Called while dragging and on arrow keys. |
| `min` | `number` | `0` | Lowest value. |
| `max` | `number` | `100` | Highest value. |
| `step` | `number` | `1` | Size of one step. |
| `label` (required) | `string` |  | Accessible name. |

```tsx
<DewSlider label="Text size" value={size} onChange={setSize} min={12} max={24} />
```

### DewSlideToConfirm

An action that needs a deliberate slide. The bar swells around the thumb, fills with the gradient behind it, and confirms when released past the far end.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` (required) | `string` |  | The words on the bar, and its accessible name. |
| `onConfirm` (required) | `() => void` |  | Called once the slide is completed (or on Enter / Space). |
| `children` | `ReactNode` |  | The thumb's icon. |

```tsx
<DewSlideToConfirm label="Slide to pay" onConfirm={pay}>
  <ArrowRight />
</DewSlideToConfirm>
```

### DewSearch

A search bar. Glass, because it floats over what it searches. Its clear button bends too.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` (required) | `string` |  | The text. |
| `onChange` (required) | `(value: string) => void` |  | Called with the new text. |
| `placeholder` | `string` |  | Shown while empty. |
| `label` (required) | `string` |  | Accessible name. |

```tsx
<DewSearch label="Search recipes" placeholder="Search recipes" value={q} onChange={setQ} />
```

## Content

Flat and matte, part of the page. Bends under a touch exactly as glass does.

### DewContent

Anything on the page that can be tapped: a tile, a row, a tinted button, a chip. Flat at rest, it swells under the finger. Tiles show no gradient; rows, chips and flat buttons bloom.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `as` | `"card" \| "row" \| "flat" \| "chip"` | `"card"` | `card` is a tile, `row` a list row (no fill until touched), `flat` a tinted button, `chip` a small pill. |
| `cover` | `ReactNode` |  | A picture that is part of the surface, such as a tile's photo. It bends with the outline. Size it with absolute positioning inside the tile. |
| `...rest` | `ButtonHTMLAttributes<HTMLButtonElement>` |  | `onClick`, `aria-*` and so on. |

```tsx
<DewContent onClick={open} cover={<img src={photo} alt="" className="tile-photo" />}>
  <div className="tile-text">Weeknight pasta</div>
</DewContent>

<DewContent as="flat" onClick={plan}><Plus /> Plan a meal</DewContent>
```

### DewCheckRow

A list row that is ticked off. A visible pill at rest; the circle fills with the accent and swells when a finger is near.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `checked` (required) | `boolean` |  | Ticked or not. |
| `onChange` (required) | `(checked: boolean) => void` |  | Called with the new state. |
| `children` (required) | `ReactNode` |  | The row's text. |

```tsx
<DewCheckRow checked={done} onChange={setDone}>2 lb beef</DewCheckRow>
```

### DewSwipeRow

A row that slides aside to act: one action each way, its colour and icon showing under the row. Past 100px (or a quick flick) letting go runs the action; short of it the row springs back. The row and the colour under it bend as one piece.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `trailing` | `DewSwipeAction` |  | Runs when the row slides left. `{ label, icon, onSelect, tone?: "danger" | "plain", color?: string }`. `color` is the app's own CSS colour for the space the row leaves, in place of a tone. |
| `leading` | `DewSwipeAction` |  | Runs when the row slides right. |
| `onSlideStart` | `() => void` |  | Called when a touch turns into a slide, for an app that also times a long press on the row. |
| `children` (required) | `ReactNode` |  | The row's content. Use `DewCheck` for a tick circle. |
| `...rest` | `HTMLAttributes<HTMLDivElement>` |  | Spread on the row: `onClick` for a tap, `role`, `aria-checked`. |

```tsx
<DewSwipeRow
  role="checkbox"
  aria-checked={done}
  onClick={toggle}
  leading={{ label: "Archive", icon: <Archive />, onSelect: archive }}
  trailing={{ label: "Delete", icon: <Trash2 />, tone: "danger", onSelect: remove }}
>
  <DewCheck />
  <span className="dew-row-text">Milk</span>
</DewSwipeRow>
```

### DewCheck

The tick circle of a row. It reads `aria-checked` from the row around it, and swells when a finger is near it. Empty, it wears a clear ring (`--dew-check-ring` sets its colour; default: the ink at 45%). Use inside `DewSwipeRow`, a `DewContent` row, or any row that `adopt` bends.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `className` | `string` |  | Extra classes for the circle. |

```tsx
<DewCheck />
```

### DewChip

A small choice that stays chosen. Chosen, it is the accent, flat.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `selected` (required) | `boolean` |  | Chosen or not. |
| `onChange` (required) | `(selected: boolean) => void` |  | Called with the new state. |
| `children` (required) | `ReactNode` |  | The chip's text. |

```tsx
<DewChip selected={on} onChange={setOn}>vegetarian</DewChip>
```

### DewField

One line of text to type, with its label inside. It swells where touched; while typing, its outline and label are the accent.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | Shown at the start of the field. Leave it out for a bare field that the app names itself (its own label, or `aria-label`). |
| `ref` | `Ref<HTMLInputElement>` |  | The text box itself, to focus or measure it. |
| `className` | `string` |  | Added to the field, the part that bends. |
| `...rest` | `InputHTMLAttributes<HTMLInputElement>` |  | `value`, `onChange`, `type`, `inputMode` and so on. |

```tsx
<DewField label="Name" value={name} onChange={(e) => setName(e.target.value)} />
```

### DewTextArea

Several lines of text to type, with its label above. It grows with the text, from `rows` lines up to a max-height put on the field.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | Shown above the text. Leave it out for a bare field that the app names itself (its own label, or `aria-label`). |
| `ref` | `Ref<HTMLTextAreaElement>` |  | The text box itself, to focus or measure it. |
| `className` | `string` |  | Added to the field, the part that bends. |
| `...rest` | `TextareaHTMLAttributes<HTMLTextAreaElement>` |  | `value`, `onChange`, `rows` (default 3) and so on. |

```tsx
<DewTextArea label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
```

### DewCalendar

A month of days to pick one from. Every day bends; the chosen day is the accent.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` (required) | `Date` |  | The chosen day. |
| `onChange` (required) | `(value: Date) => void` |  | Called with the day that was tapped. |
| `locale` | `string` |  | BCP 47 tag for month and weekday names. Defaults to the browser's. |

```tsx
<DewCalendar value={day} onChange={setDay} />
```

### DewAccordion

A heading that opens to show what is under it.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` (required) | `ReactNode` |  | The heading. |
| `defaultOpen` | `boolean` | `false` | Open at first. |
| `children` (required) | `ReactNode` |  | What it shows when open. |

```tsx
<DewAccordion title="Ingredients" defaultOpen>
  Spaghetti, garlic, olive oil.
</DewAccordion>
```

## Panel

Glass that comes over the page.

### DewMenu

A list of actions on a glass panel that pours out of its button like a drop. Each row bends.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `trigger` (required) | `ReactNode` |  | What the button shows. |
| `button` | `DewButtonProps` |  | Props for the button, such as `shape` or `aria-label`. |
| `label` (required) | `string` |  | Accessible name of the menu. |
| `items` (required) | `DewMenuItem[]` |  | Each is `"separator"`, `{ heading }`, or `{ label, icon?, onSelect?, tone?: "danger", checked? }`. |
| `align` | `"start" \| "end"` | `"start"` | Which edge of the button the panel lines up with. |
| `side` | `"bottom" \| "top"` | `"bottom"` | Opens under or over the button. |

```tsx
<DewMenu
  label="Recipe actions"
  align="end"
  trigger={<Ellipsis />}
  button={{ shape: "round", "aria-label": "More" }}
  items={[
    { label: "Edit", icon: <Pencil />, onSelect: edit },
    "separator",
    { label: "Delete", icon: <Trash2 />, tone: "danger", onSelect: remove },
  ]}
/>
```

### DewSelect

One value out of a list, shown on a button; the list is a menu with a tick on the current value.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` (required) | `string` |  | Accessible name. |
| `value` (required) | `T` |  | The current value. |
| `options` (required) | `{ value: T; label: string }[]` |  | The values to choose from. |
| `onChange` (required) | `(value: T) => void` |  | Called with the new value. |
| `align` | `"start" \| "end"` | `"start"` | Which edge of the button the list lines up with. |
| `side` | `"bottom" \| "top"` | `"bottom"` | Opens under or over the button. |

```tsx
<DewSelect
  label="Sort by"
  value={sort}
  onChange={setSort}
  options={[
    { value: "recent", label: "Recent" },
    { value: "name", label: "Name" },
  ]}
/>
```

### DewPopover

A glass panel that pours out of its button and holds anything.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `trigger` (required) | `ReactNode` |  | What the button shows. |
| `button` | `DewButtonProps` |  | Props for the button. |
| `label` (required) | `string` |  | Accessible name of the panel. |
| `align` | `"start" \| "end"` | `"start"` | Which edge of the button the panel lines up with. |
| `side` | `"bottom" \| "top"` | `"bottom"` | Opens under or over the button. |
| `children` (required) | `ReactNode` |  | The panel's content. |

```tsx
<DewPopover label="About servings" trigger={<Info />} button={{ shape: "round", "aria-label": "About servings" }}>
  Change the servings and every amount follows.
</DewPopover>
```

### DewSheet

A glass sheet that rises from the foot of the screen. A touch on the dimmed page behind it, or Escape, closes it.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` (required) | `boolean` |  | Shown or not. |
| `onClose` (required) | `() => void` |  | Called when the user dismisses it. |
| `title` (required) | `string` |  | Heading and accessible name. |
| `children` (required) | `ReactNode` |  | The sheet's content. |

```tsx
<DewSheet open={open} onClose={() => setOpen(false)} title="Add to calendar">
  <DewButton tone="accent" size="lg" onClick={add}>Add to Friday</DewButton>
</DewSheet>
```

### DewAlert

A question that must be answered before anything else.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` (required) | `boolean` |  | Shown or not. |
| `title` (required) | `string` |  | The question. |
| `children` | `ReactNode` |  | One line of detail. |
| `actions` (required) | `{ label: string; tone?: "accent" \| "danger"; onSelect: () => void }[]` |  | The answers, side by side. Close the alert in `onSelect`. |

```tsx
<DewAlert
  open={asking}
  title="Delete this recipe?"
  actions={[
    { label: "Cancel", onSelect: () => setAsking(false) },
    { label: "Delete", tone: "danger", onSelect: remove },
  ]}
>
  You can't undo this.
</DewAlert>
```

## Feedback

Tells the user something. Not tappable.

### DewBadge

A small label on content: a count or a state.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `tone` | `"plain" \| "accent"` | `"plain"` | `accent` draws the eye. |
| `children` (required) | `ReactNode` |  | The text. |

```tsx
<DewBadge tone="accent">New</DewBadge>
```

### DewToast

A short word from the app that drops in at the top of the screen. The app decides when it leaves.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` (required) | `boolean` |  | Shown or not. |
| `icon` | `ReactNode` |  | Shown before the text, in the accent. |
| `children` (required) | `ReactNode` |  | The text. |

```tsx
<DewToast open={!!message} icon={<Check />}>{message}</DewToast>
```

### DewTooltip

A few words that explain a control, shown while a pointer rests on it or it has keyboard focus. It does not show on touch.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `text` (required) | `string` |  | The words. |
| `children` (required) | `ReactNode` |  | The control it explains. |

```tsx
<DewTooltip text="Add to favourites">
  <DewButton shape="round" aria-label="Favourite"><Heart /></DewButton>
</DewTooltip>
```

### DewProgress

How far along something is. With no `value`, a band of the gradient runs along the track.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` |  | From 0 to 1. Leave out while the length is unknown. |
| `label` (required) | `string` |  | Accessible name. |

```tsx
<DewProgress label="Upload" value={0.4} />
```

### DewSpinner

Work under way with no length to show. It moves, so it wears the gradient.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | `"Loading"` | Accessible name. |

```tsx
<DewSpinner />
```

### DewSkeleton

The shape of content that has not arrived yet.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `width` | `number \| string` |  | CSS width. Fills the line by default. |
| `height` | `number` | `16` | Height in px. |

```tsx
<DewSkeleton width="70%" />
```
