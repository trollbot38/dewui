import {
  Archive,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronLeft,
  Copy,
  Ellipsis,
  Heart,
  Info,
  ListChecks,
  Minus,
  Pencil,
  Plus,
  Share,
  Sparkles,
  Sun,
  Trash2,
} from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import {
  DewAccordion,
  DewAlert,
  DewBadge,
  DewButton,
  DewCalendar,
  DewCheck,
  DewCheckRow,
  DewChip,
  DewContent,
  DewField,
  DewGroup,
  DewMenu,
  DewPopover,
  DewProgress,
  DewRoot,
  DewSearch,
  DewSegmented,
  DewSelect,
  DewSheet,
  DewSkeleton,
  DewSlider,
  DewSlideToConfirm,
  DewSpinner,
  DewSwipeRow,
  DewSwitch,
  DewTextArea,
  DewToast,
  DewTooltip,
} from "@trollbot38/dewui";

import "./playground.css";

/** Main colours to try. An app sets its own with `accent` on DewRoot. */
const ACCENTS = { red: "#e5484d", blue: "#2f7cf6", green: "#1f9d55", violet: "#7a5cf5" };
const TAGS = ["dinner", "pasta", "quick", "vegetarian", "meal prep"];
const ITEMS = ["2 lb beef", "3 lamb chops", "1 cabbage", "Soy sauce"];

/** The playground: every component, on a page that can be tapped. */
export function Playground({ nav }: { nav?: ReactNode }) {
  const [ownTick, setOwnTick] = useState(false);
  const [accent, setAccent] = useState<keyof typeof ACCENTS>("red");
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [scope, setScope] = useState<"all" | "favorites" | "drafts">("all");
  const [tab, setTab] = useState<"today" | "lists" | "recipes" | "calendar">("recipes");
  const [plan, setPlan] = useState(true);
  const [notify, setNotify] = useState(false);
  const [scale, setScale] = useState(40);
  const [servings, setServings] = useState(4);
  const [liked, setLiked] = useState(false);
  const [tags, setTags] = useState<string[]>(["dinner"]);
  const [done, setDone] = useState<string[]>([ITEMS[1]]);
  const [sort, setSort] = useState<"recent" | "name" | "time">("recent");
  const [query, setQuery] = useState("");
  const [name, setName] = useState("Weeknight spaghetti");
  const [day, setDay] = useState(() => new Date());
  const [notes, setNotes] = useState("Salt the water well.");
  const [sheet, setSheet] = useState(false);
  const [alert, setAlert] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const say = (text: string) => {
    setToast(text);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2200);
  };

  useEffect(() => {
    setTheme(window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  }, []);

  const toggle = (list: string[], item: string) =>
    list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

  return (
    <DewRoot adopt className="lab" theme={theme} accent={ACCENTS[accent]}>
      <div className="lab-air" aria-hidden>
        <i />
        <i />
        <i />
      </div>

      <div className="lab-inner">
        {nav}
        <h1>Dew</h1>
        <p className="lab-note" style={{ marginTop: 6 }}>
          Everything you touch bends like liquid. Controls are glass, content is flat, and the colour comes from
          one main colour that the app chooses. Press, hold and drag anything on this page.
        </p>

        <div className="lab-settings">
          <DewSegmented
            label="Accent"
            variant="flat"
            value={accent}
            onChange={setAccent}
            options={[
              { value: "red", label: "Red" },
              { value: "blue", label: "Blue" },
              { value: "green", label: "Green" },
              { value: "violet", label: "Violet" },
            ]}
          />
          <DewSegmented
            label="Theme"
            variant="flat"
            value={theme}
            onChange={setTheme}
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
          />
        </div>

        <h2>Controls</h2>
        <p className="lab-note">
          Glass that floats over the page. Only the part under your finger swells, then it settles
          back. Colour blooms from the touch.
        </p>

        <p className="lab-try">Press and hold a button, then slide your finger along it</p>
        <div className="lab-photo">
          <div className="lab-photo-top">
            <DewButton shape="round" aria-label="Back">
              <ChevronLeft />
            </DewButton>
            <div className="lab-line">
              <DewButton
                shape="round"
                aria-label="Favorite"
                aria-pressed={liked}
                onClick={() => setLiked(!liked)}
              >
                <Heart fill={liked ? "currentColor" : "none"} />
              </DewButton>
              <DewMenu
                label="More"
                align="end"
                trigger={<Ellipsis />}
                button={{ shape: "round", "aria-label": "More" }}
                items={[
                  { label: "Edit", icon: <Pencil />, onSelect: () => say("Editing") },
                  { label: "Duplicate", icon: <Copy />, onSelect: () => say("Duplicated") },
                  { label: "Share", icon: <Share />, onSelect: () => say("Link copied") },
                  "separator",
                  {
                    label: "Delete",
                    icon: <Trash2 />,
                    tone: "danger",
                    onSelect: () => setAlert(true),
                  },
                ]}
              />
            </div>
          </div>
          <div className="lab-photo-foot lab-spread">
            <DewButton>
              <Sparkles />
              Sous Chef
            </DewButton>
            <DewButton tone="accent">Start cooking</DewButton>
          </div>
        </div>

        <p className="lab-try">Buttons that share a row</p>
        <DewGroup label="Servings">
          <DewButton aria-label="Fewer" onClick={() => setServings(Math.max(1, servings - 1))}>
            <Minus />
          </DewButton>
          <DewButton>{servings} servings</DewButton>
          <DewButton aria-label="More" onClick={() => setServings(servings + 1)}>
            <Plus />
          </DewButton>
        </DewGroup>

        <p className="lab-try">Tap across: the lens stretches as it travels</p>
        <DewSegmented
          label="Recipes shown"
          value={scope}
          onChange={setScope}
          options={[
            { value: "all", label: "All" },
            { value: "favorites", label: "Favorites" },
            { value: "drafts", label: "Drafts" },
          ]}
        />

        <p className="lab-try">Hold the slider's thumb, then slide: the track swells around it</p>
        <div className="lab-panel">
          <div className="lab-spread">
            <span>Weekly meal plan</span>
            <DewSwitch label="Weekly meal plan" checked={plan} onChange={setPlan} />
          </div>
          <div className="lab-spread">
            <span>Reminders</span>
            <DewSwitch label="Reminders" checked={notify} onChange={setNotify} />
          </div>
        </div>
        <div className="lab-panel lab-panel-pad" style={{ marginTop: 10 }}>
          <div className="lab-spread">
            <span>Text size</span>
            <span className="lab-value">{scale}</span>
          </div>
          <DewSlider label="Text size" value={scale} onChange={setScale} />
        </div>

        <p className="lab-try">Slide to confirm: the bar swells around the thumb</p>
        <DewSlideToConfirm label="Slide to start cooking" onConfirm={() => say("Cooking started")}>
          <ArrowRight />
        </DewSlideToConfirm>

        <p className="lab-try">Search</p>
        <DewSearch
          label="Search recipes"
          placeholder="Search recipes"
          value={query}
          onChange={setQuery}
        />

        <h2>Menus and popovers</h2>
        <p className="lab-note">
          A glass panel grows out of its button and settles. Each row inside bends under your
          finger.
        </p>
        <div className="lab-line">
          <DewMenu
            label="Recipe actions"
            trigger={
              <>
                <Ellipsis />
                Menu
              </>
            }
            items={[
              { heading: "This recipe" },
              { label: "Edit", icon: <Pencil />, onSelect: () => say("Editing") },
              { label: "Duplicate", icon: <Copy />, onSelect: () => say("Duplicated") },
              { label: "Share", icon: <Share />, onSelect: () => say("Link copied") },
              "separator",
              { label: "Delete", icon: <Trash2 />, tone: "danger", onSelect: () => setAlert(true) },
            ]}
          />
          <DewSelect
            label="Sort by"
            value={sort}
            onChange={setSort}
            options={[
              { value: "recent", label: "Recent" },
              { value: "name", label: "Name" },
              { value: "time", label: "Cook time" },
            ]}
          />
          <DewPopover
            label="About servings"
            align="end"
            trigger={<Info />}
            button={{ shape: "round", "aria-label": "About servings" }}
          >
            <b>Servings</b>
            <p style={{ margin: "4px 0 0", color: "var(--dew-ink-2)" }}>
              Change the servings and every amount in the recipe follows.
            </p>
          </DewPopover>
        </div>

        <h2>Sheets, alerts and toasts</h2>
        <p className="lab-note">Glass that comes over the whole page.</p>
        <div className="lab-line">
          <DewButton onClick={() => setSheet(true)}>Open a sheet</DewButton>
          <DewButton onClick={() => setAlert(true)}>Ask a question</DewButton>
          <DewButton onClick={() => say("Added to Friday")}>Show a toast</DewButton>
          <DewTooltip text="Shown on hover or focus">
            <DewButton>Tooltip</DewButton>
          </DewTooltip>
        </div>

        <h2>Content</h2>
        <p className="lab-note">
          Part of the page: flat at rest. It bends and blooms under your finger the same way the
          glass does.
        </p>

        <p className="lab-try">Tap a tile</p>
        <div className="lab-tiles">
          <DewContent cover={<span className="lab-tile-photo" data-n="1" />}>
            <span className="lab-tile-gap" />
            <span className="lab-tile-text">
              Weeknight pasta
              <span className="lab-tile-sub">25 min</span>
            </span>
          </DewContent>
          <DewContent cover={<span className="lab-tile-photo" data-n="2" />}>
            <span className="lab-tile-gap" />
            <span className="lab-tile-text">
              Spring greens bowl
              <span className="lab-tile-sub">15 min</span>
            </span>
          </DewContent>
        </div>

        <p className="lab-try">Tick things off</p>
        <div className="lab-stack">
          {ITEMS.map((item) => (
            <DewCheckRow
              key={item}
              checked={done.includes(item)}
              onChange={() => setDone(toggle(done, item))}
            >
              {item}
            </DewCheckRow>
          ))}
        </div>

        <p className="lab-try">Slide a row left or right</p>
        <div className="lab-stack">
          {["Milk", "Eggs", "Butter"].map((item) => (
            <DewSwipeRow
              key={item}
              role="checkbox"
              aria-checked={done.includes(item)}
              onClick={() => setDone(toggle(done, item))}
              leading={{
                label: "Archive",
                icon: <Archive />,
                onSelect: () => say(`${item} archived`),
              }}
              trailing={{
                label: "Delete",
                icon: <Trash2 />,
                tone: "danger",
                onSelect: () => say(`${item} deleted`),
              }}
            >
              <DewCheck />
              <span className="dew-row-text">{item}</span>
            </DewSwipeRow>
          ))}
        </div>

        <p className="lab-try">Choose a few</p>
        <div className="lab-line">
          {TAGS.map((tag) => (
            <DewChip
              key={tag}
              selected={tags.includes(tag)}
              onChange={() => setTags(toggle(tags, tag))}
            >
              {tag}
            </DewChip>
          ))}
        </div>

        <p className="lab-try">A button inside content</p>
        <div className="lab-stack">
          <DewContent as="flat">
            <Plus />
            Plan a meal
          </DewContent>
          <DewContent as="flat">
            <Share />
            Share this list
          </DewContent>
        </div>

        <p className="lab-try">Type something</p>
        <div className="lab-stack">
          <DewField label="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <DewField label="Servings" inputMode="numeric" defaultValue="4" />
          <DewField aria-label="Email" type="email" placeholder="Email" />
          <DewTextArea label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        <p className="lab-try">Pick a day</p>
        <div className="lab-panel lab-panel-pad">
          <DewCalendar value={day} onChange={setDay} />
        </div>

        <p className="lab-try">While something loads</p>
        <div className="lab-panel lab-panel-pad lab-stack" style={{ paddingBottom: 16 }}>
          <div className="lab-spread">
            <span>Reading your recipe</span>
            <DewSpinner />
          </div>
          <DewProgress label="Reading" />
          <DewProgress label="Upload" value={scale / 100} />
          <DewSkeleton width="70%" />
          <DewSkeleton width="45%" />
        </div>

        <p className="lab-try">Open a heading</p>
        <div className="lab-panel">
          <DewAccordion
            title={
              <>
                Ingredients <DewBadge>8</DewBadge>
              </>
            }
            defaultOpen
          >
            Spaghetti, garlic, olive oil, chilli flakes, parsley, lemon, parmesan, salt.
          </DewAccordion>
          <DewAccordion
            title={
              <>
                Notes <DewBadge tone="accent">New</DewBadge>
              </>
            }
          >
            Salt the water well. Keep a cup of it for the sauce.
          </DewAccordion>
        </div>

        <h2>Your own elements</h2>
        <p className="lab-note">
          These are plain HTML buttons and a link with their own styles, not Dew components. <code>adopt</code> on{" "}
          <code>DewRoot</code> makes everything tappable inside it bend, so an app that already exists gets the
          liquid touch without a rewrite.
        </p>
        <div className="lab-line" style={{ marginTop: 14 }}>
          <button type="button" className="plain plain-solid">
            Solid
          </button>
          <button type="button" className="plain plain-line">
            Outlined
          </button>
          <button type="button" className="plain plain-text">
            Text only
          </button>
          <a className="plain plain-soft" href="#/docs">
            A link
          </a>
        </div>
        <div className="lab-line" style={{ marginTop: 10 }}>
          <div className="plain-group" role="group" aria-label="Two buttons in one pill" data-dew="group">
            <button type="button" className="plain">
              One
            </button>
            <button type="button" className="plain">
              pill
            </button>
          </div>
          <button
            type="button"
            className="plain plain-soft"
            role="checkbox"
            aria-checked={ownTick}
            onClick={() => setOwnTick(!ownTick)}
            style={{ gap: 10 }}
          >
            <DewCheck />A tick of Dew's
          </button>
        </div>

        <h2>The rules</h2>
        <ul className="lab-ideas">
          <li>
            <b>Colour at rest is the app's.</b> The gradient shows only while something is touched
            or moving. It is made from the app's main colour and the shades beside it.
          </li>
          <li>
            <b>Everything you can tap bends.</b> Only the part under the finger swells. It follows
            the finger, then falls back and settles.
          </li>
          <li>
            <b>Controls are glass, content is flat.</b> Both bend the same way. A chosen or ticked
            state is the app's main colour.
          </li>
        </ul>
      </div>

      <DewSheet open={sheet} onClose={() => setSheet(false)} title="Add to calendar">
        <div className="lab-stack">
          <DewSegmented
            label="Meal"
            variant="flat"
            value={scope}
            onChange={setScope}
            options={[
              { value: "all", label: "Lunch" },
              { value: "favorites", label: "Dinner" },
              { value: "drafts", label: "Snack" },
            ]}
          />
          <div className="lab-spread" style={{ padding: "6px 4px" }}>
            <span>Add the ingredients to my list</span>
            <DewSwitch label="Add the ingredients to my list" checked={plan} onChange={setPlan} />
          </div>
          <DewButton
            tone="accent"
            size="lg"
            onClick={() => {
              setSheet(false);
              say("Added to Friday");
            }}
          >
            Add to Friday
          </DewButton>
        </div>
      </DewSheet>

      <DewAlert
        open={alert}
        title="Delete this recipe?"
        actions={[
          { label: "Cancel", onSelect: () => setAlert(false) },
          {
            label: "Delete",
            tone: "danger",
            onSelect: () => {
              setAlert(false);
              say("Recipe deleted");
            },
          },
        ]}
      >
        You can't undo this.
      </DewAlert>

      <DewToast open={!!toast} icon={<Check />}>
        {toast || "\u00a0"}
      </DewToast>

      <div className="lab-dock">
        <div className="lab-dock-row">
          <DewSegmented
            label="Sections"
            variant="bar"
            value={tab}
            onChange={setTab}
            options={[
              { value: "today", label: "Today", icon: <Sun /> },
              { value: "lists", label: "Lists", icon: <ListChecks /> },
              { value: "recipes", label: "Recipes", icon: <BookOpen /> },
              { value: "calendar", label: "Calendar", icon: <CalendarDays /> },
            ]}
          />
          <DewButton tone="accent" shape="round" size="lg" aria-label="Add">
            <Plus />
          </DewButton>
        </div>
      </div>
    </DewRoot>
  );
}
