# @veelume/ui

A Svelte 5 UI kit distilled from real apps, so the next one starts from solved problems.
**Opinionated by default, escapable by design.**

This file is the **rulebook** — what must hold. The _why_, the evidence behind each decision,
and the running casebook live in the vault note `Programmieren/Projects/veelume-ui.md`. If a
rule here looks arbitrary, the reason is there; don't relitigate it from scratch.

---

## What exists

| Module            | Layer | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ----------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `context/`        | L1    | Every word of the kit in English and German, chosen by the message locale, plus **two locales** (message, formatting), `format` and `hourCycle`. No runes — reactivity comes from the app's getters. `setKitContext` also lets go of selected text for the whole window (`selection.ts`), so no part does that itself.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `format/`         | L1    | Values as text by kind (number, money, percent, change, amount, date, time, age, duration, bytes, list). Pure, tested, reached as `kit.format`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `icon/`           | L1+L2 | `Icon` and the names it takes: meanings (`delete`), each mapped to a Phosphor glyph in `meanings.ts`. `glyphs.ts` is generated (`pnpm icons`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `lab/`            | —     | `@veelume/ui/lab`: parts not settled yet, see _The lab_.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `theme/`          | L1    | The shared design vocabulary: `breakpoints` (window-size classes) and `palette.ts` (the colour generator behind `veelume-theme`) and `types.ts` (`Icon`/`IconOf`, `StatusTone` — aliased publicly as `ActionIcon`/`NavIcon`/`StatusTone` by their owning modules). Admission test: needed by ≥2 modules AND importing from the natural owner would cross layers. No markup, no barrel.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `collection/`     | L1    | Scoped cache, keyset accumulation, optional write layer. `.svelte.ts`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `collection/http` | L1    | The HTTP + SSE transport: `createHttpIO`, `sseInvalidation` (reconnect discipline), `classifyHttpError`. Plain `.ts`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `window/`         | L1    | Viewport windowing — spacer + `translateY`, neutral below its threshold. `.svelte.ts`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `scroll/` | L1 | `scrollToElement` (something one has) and `createScroller` (a box: every part that scrolls takes one as `scroll`). `goalOf` is the arithmetic, `moveBox` the movement. |
| `browse/`         | L1    | URL-backed query/facets/sort. Canonical encoding, history split.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `surface/`        | L1+L2 | `pipeline.svelte.ts` (derive → search → filter → sort → group → counts) and `Surface.Root/.List/.ListHeader/.FilterButton/.FilterField/.Split/.Toolbar`, plus the workbench chrome `Surface.Tab/.Pane/.PaneBody/.Panes` (a `Pane` alone in a `Split` runs from edge to edge by itself, so no page says it for phones), and `Surface.Supporting` (Material's supporting-pane layout, standalone — no Root). Plus the WORKBENCH: `createWorkset` (L1 — the preview/pin tab state machine) and `Surface.TabStrip` (L2 — the strip, owning the URL→workset sync).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `form/`           | L1+L2 | **A record:** `createRecordForm` (draft, checks, saving together or as you go, kept drafts), `RecordForm`, `recordFormActions`, `joinForms` (several forms, one Save), `LeaveGuard`, `EditableRows` (a short list edited in place). **A control:** `Field` (label, hint or error, `Optional`), `TextInput`, `SearchField`, `NumberInput`, `DateInput`, `TimeInput`, `Combobox`, `Select`, `Segmented`, `RadioGroup`, `Checkbox`, `Switch`. All stateless: they show a value and report the next one. The rules are in _L2 — forms_ below.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `actions/`        | L2    | `Actions` (the three tiers), `ActionMenu`, `Button`, `Bar` (the one bar geometry), `ContextMenu` (the same menu at the pointer, a sheet on a phone). `Guarded` runs every action through its guard; `ActionButton` is for a part that shows a single one.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `page/`           | L2+L3 | `Page` (the column every page is: the header stays, the rest takes the height; never write it by hand), `PageHeader` (what a page or a record is: title or way back, views, main action), `ViewTabs` (the views alone, for a part of a page), `PageBody` (what scrolls under the header, with the page's inset; `cards` puts them side by side, every row full, `fill` is for a table).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `card/`           | L2    | `Card` (title, a note, a quiet action or any control at its end; `flush` for a list edge to edge), `LeadCard` (the one that stands out), `Section` (the same group of things inside a record, without a box: a line parts it from the one before, and its `Surface.PaneBody` is `flush`; several parts in one stand apart by themselves), `ShortList` (a list's rows without its header, search and cursor: the first few, then the rest in place or on their page).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `measure/`        | L1+L2 | `Figure` and `Figures` (a number that matters), and the small bars beside numbers: `ShareBar` (how much of a whole; `ShareBars` for several under each other by name), `StackedBar` (what a whole is made of), `RangeBars` (from the smallest to the largest, several on one scale; `RangeBar` and `RangeAxis` are its parts, for the rows of a list), `StepProgress` (how far something has come). They show how things ARE; work that is running has `Progress`. The arithmetic is in `types.ts`, tested.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `dashboard/` | L2 | `Dashboard`: a start page's cards on one grid, each spanning the columns and rows of its size; the user may move, resize and hide them. `types.ts` places them. `FigureCard` (in `card/`) is a figure with a card of its own, `FigureSwitch` (in `measure/`) figures that choose the chart below them. |
| `chart/`          | L2    | `BarChart` and `LineChart` (a series and what it is compared with), `Sparkline` under a `Figure`, `Distribution` + `bucketsOf` (how often which value; whole values such as days are never split), `HeatGrid` (two things at once). `Plot` is what they share and stays inside; the scale and the labels are plain functions in `types.ts`. |
| `badge/`          | L2    | A shape per job. `StatusBadge` + `resolveStatus`: the round one, a status with per-domain status→(label, tone) maps, labels as functions; `Row.badge` takes the resolved form. `Tag`: grey and square, a word about the thing, never pressed. `Chip` and `Chips`: outlined, something to open or take away; after a removal the keyboard lands on the chip that took the place. A `Tone` is one of the six status tones or `hue-<name>`, a colour of the app's own; `theme/tones.ts` is the one source for what a tone looks like.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `dialog/`         | L2    | `Dialog`, the modal one: in the middle, the page behind it inert, the focus kept in and given back, bits-ui underneath. With an `action` it draws its own row, Cancel and the verb, and Enter in a field presses the verb; without one the content brings its buttons (a picker, a wizard). `ConfirmDialog` is the question before a loss: Cancel first, so that the focus starts on the safe choice, and the CALLER closes on confirm, since it may fail and `problem` says why. `Sheet` stands at the edge: `at="side"` for making something without leaving the list, at the bottom for what was tapped down there.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `files/` | L1+L2 | `FileDrop` (takes files, dropped or picked). `types.ts` decides which fit and why the others do not, `dragged.svelte.ts` watches the window once for all of them. |
| `picker/`         | L2    | stibu's five pickers as one pair against the four named axes: `items` is a reactive prop (store vs list is invisible), `multiple` (onpick always delivers an array — single = one immediately, multi = selection on confirm, surviving searches), `row` snippet, and inline-vs-dialog as a SPLIT — `Picker` is the embeddable search+list (windowed like every long list), `PickerDialog` only wraps it in the modal, so the modes cannot drift. Dialog close unmounts → reopening starts clean (stibu reset by hand).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `access/` | L1 | `access`: what a person needs from every app (contrast, status colours, text size, motion, messages). Kept on the device, applied to `<html>` as soon as the kit loads. `Settings.Accessibility` is where it is chosen. |
| `stored/`         | L1    | `storedValue(key, initial, validate?)` — a reactive value backed by localStorage with a VALIDATING loader (Hearth's prefs pattern; the demo's appearance store rides it). Rejected reads fall back to `initial` silently; persists as JSON, offers non-JSON reads to the validator raw so donor-era bare strings migrate on first load.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `state/`          | L1+L2 | The states around data, one part each so they never look alike: `Skeleton` (the real parts with stand-in values, every text a bar), `NothingYet`, `NothingMatches`, `AllDone`, `NeedsPermission`, `Failed` (a page, pane or list) and `FailedPart` (a card's body; a `Figure` and a `Row` take the same as `failed`), `Notice` (about something on the page), `Strip` and `OfflineStrip` (true for the whole app, in `Shell.Content`'s `banner`), `Age`. `connection` is whether the app can reach what it works with. Words and timing are in `types.ts`, tested.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `loading/`        | L2    | `Loading` (a spinner, where nothing is known about what will come), `Progress` (work with a known extent; without `value` it only says that something runs), `Placeholder` (nothing picked yet).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `compare/`        | L2    | `Compare`, the third view of a working set: N entities aligned and read-only, transposed (attributes down, entities across). `better` opt-in per attribute; column sort cycles best → reversed → given order.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `table/`          | L1    | `Column`, the one description of a value that aligned rows, the table, the phone list’s order and the choice of columns all draw from. `types.ts` is pure and tested: writing, totals, order, widths. `Cell` and `EditCell` are internal.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `wizard/`         | L2    | `Wizard`, the step frame — steps are a REACTIVE prop, the host (full-screen or dialog) is the app's, the Picker/PickerDialog split again. A `header` snippet replaces the Bar for a host whose step heading is a page heading (Starlume's full-window onboarding); body and footer stay the kit's, so Back/Next and the gate cannot drift. A step's `note` stands above its content, `problem` says on the last step why finishing failed. `WizardDialog` is the dialog half, one size for all steps.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `reorder/`        | L1+L2 | `createReorder` and the handle: a row put elsewhere by mouse, finger, arrow keys or the menu its handle opens. Internal, used by `EditableRows` and by a list with `move`. `types.ts` is the arithmetic, tested.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `popup/`          | L2    | `Popup`, the anchored-panel base — extracted once FilterButton and Notify.Center disagreed about dismissal. Owns the semantics (outside click via a catcher, Escape, focus return only when it was in the panel and closing stranded it on `<body>`: returned any time else, a field that closes its list on leaving traps Tab) AND the placement, in `place.ts`, which the tooltip and the explanation share: 4 px from the control, on the other side only when it fits only there, on the control's start edge or else its end edge, never pushed in between, as high as the room there is. Anchor = the consumer's wrapper (the panel's PARENT), tracked via `autoUpdate`; the panel is invisible until the first position lands — so a consumer that focuses into it retries until it shows (`Select` does). **⚑ The panel is positioned `fixed`** (floating-ui's fixed strategy), so a card that clips its content (`overflow: hidden` for a rounded art ground) does not clip the panel — Starlume's mining cards were the consumer. An ancestor with a `transform` or `contain: layout` would become its containing block and cut it off, so `Dialog` and `Sheet` have neither once they are open. **Escape goes one step at a time**: the content of the panel first, then the panel, then the dialog around it.                                                                                                                                                                                                                                                                                                                                                   |
| `tooltip/`        | L2    | `data-tip` on any element is its tooltip, `aria-keyshortcuts` adds the keys. One layer draws them all, mounted by `setKitContext`. `Explain`: a card that says how a value came about, for mouse, keyboard and finger. Both wear the one look in `look.ts`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `keys/`           | L1+L2 | `defineShortcuts` and `bindShortcut`, the kit's own (`kitKeys`), and F6 between the areas of a page (`data-region`). `types.ts` says what a shortcut may be and is tested.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `palette/`        | L2+L3 | `Shell.Palette`: Ctrl+K over pages, records and what can be done right now. `types.ts` ranks what is found and is tested.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `notify/`         | L1+L2 | The notification funnel (Hearth's design + Starlume's deltas). ONE store: `notify()` for in-app code, `ingest()` for adapters (keyed dedupe; `toast: false` for hydrated backlog — a suspended webview runs no JS, so catch-up entries badge but never toast). Sticky-by-level (info/success fade, warning/error persist), bounded at 100, session-only — durable history and native-toast fallback are backend concerns. Surfaces compose independently: `Notify.Toasts` (once, root layout; nothing fades while pointed at), `offerUndo` (a toast that takes back what was just done; never kept in the center, and exactly one of `undo` and `done` runs), `Notify.Bell` (unread count; `onclick` is the whole contract), `Notify.Center` (anchored panel, marks read on open, position classes REPLACE the default — merged `top-*` utilities resolve by stylesheet order), `Notify.List` (the Center's rows, embeddable — the Picker/PickerDialog split; a page host is the bar-width answer, mark-read policy stays the host's). Beside it, `activities` — live background work as a SECOND store (mutable state next to the write-once log; one list would break `ingest`'s keyed dedupe): `setActivities` replaces the snapshot (the work may run in a backend — a suspended webview catches up by re-reading, not replaying), the List renders it as "Now" above the log ("Earlier"), running rows tick elapsed time off one shared 1s `setInterval`, waiting rows show their reason without a timer, the Bell carries a busy mark. Never dismissable, never unread; how work ENDS is the log's job (failure → notification, worthwhile success → quiet `ingest`). |
| `shell/`          | L3    | `Shell.Root/.Rail/.Content/.BottomBar/.Palette` (parts on the Surface contract), `Shell.Brand` (the sidebar's first row: the app's name, and a bell at its end), `Shell.WindowBar` (the title bar of an app that draws its own), `Shell.SettingsFooter`/`.AccountFooter` (default rail footers, without/with an account concept), `AppShell` (the default arrangement), `NavRail`, `BottomNav`. (`breakpoints` lives in `theme/` — L1 logic the shell reads but does not own.)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `settings/`       | L2+L3 | The stibu-shaped settings scaffold: `Settings.Root` (three-state responsive list-detail), `.List`, `.Page` (`PageHeader` + content column, `wide` for a table that needs the whole width), `.Section` (title optional — untitled it supplies only the rule and rhythm around Rows), `.Row` (label+hint left, control trailing; the label names the control and can be clicked in its place, so a control in it needs no `label`; adapts by CONTENT via flex-wrap against the label's min width — inline while the control fits, wrapped below it when not, so a Switch stays inline on a phone where a wide Segmented drops. No prop, no breakpoint), `.Placeholder`. Categories are data (`SettingsCategory[]`); adding a setting is one entry plus one small routed page. The page of the keyboard shortcuts is the kit's own: `Root` adds it, and no app writes or routes one.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |

Everything is exercised by a real surface in `apps/demo` — Catalog (derive +
overlay), Loans (scoped, four closers), Preferences (solo record), and
`/gallery` for every component state.

## Layers

Every piece belongs to exactly one, decided by: **is there one right answer?**

|        | Contains                                                   | Distribution | Drift                                                                                                                                                                        |
| ------ | ---------------------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **L1** | logic, **no markup** — caches, state machines, derivations | versioned    | must not drift; central fix reaches everyone                                                                                                                                 |
| **L2** | compound components; every part overridable via `Snippet`  | versioned    | must not drift                                                                                                                                                               |
| **L3** | default arrangements of L2 parts + theme                   | versioned    | divergence is legitimate, and it happens by **recomposition**: the app writes its own arrangement _in the app_ from kit parts, which keep updating centrally. Never copy-in. |

L1 cannot constrain the UI because it has no opinion about the DOM. That is what makes the
split work: **the part with the most value has the least surface area.**

## The cage rules

1. **Design from named variation, not instance count.** A generic design does not need a second
   app; it needs the axis of variation to be _nameable_ — what would differ between two uses,
   and does the design absorb it without a flag? Can't name it → you are generalising instance
   #1's accidents. **Designing is cheap; _freezing_ an API others depend on is not — commit at
   the version bump, not at the design.**
2. **Forking is supported, not a failure.** An app that outgrows an L2 component copies it in and
   stops importing it, while keeping the L1 dependency. The expensive part was never the markup.
3. **No prop for a one-app need.** The answer is a snippet override or a fork — never
   `variant="someapp"`, never a fourth boolean. Every such prop taxes every consumer forever,
   and they compound into exactly the rigid-system-plus-workarounds this kit exists to avoid.
4. **Pin by tag, break freely.** Every consumer is ours. A breaking change is a coordinated bump,
   not an ecosystem event — do not contort an API to preserve compatibility nobody is owed.

## Coupling contract

A kit component may depend on:

- **design tokens** — freely
- **props / snippets** — freely
- **injected context** — deliberately (labels, locales, appearance prefs)

**Never a direct app-store import.** This one rule is the whole difference between a portable
component and connect-neo's `CollectionSurface`, which was excellent and unportable because it
reached for `session.soleMarket`, `entryFor(navId)`, `appearance.listCollapsed`, a German URL
param and five hardcoded German strings.

Corollary: **no hardcoded user-facing strings anywhere in this package.**

---

## Architecture — the decided parts

### The pipeline

Every list surface, both archetypes, is the same steps:

```
scoped cache → derive rows → search/filter/sort → group → window → render
```

**⚑ `derive` runs BEFORE `filter`, always.** A catalog filters on properties that only exist
_after_ derivation joins an overlay (Hearth filters on `owned`, which no raw record carries).
A 1:1 CRUD surface cannot tell the difference — which is exactly why the order must be pinned
deliberately rather than discovered.

**Grouping is SECTIONS, not bundles.** `groupBy?: GroupDef[]` (levels, outermost first)
partitions the flat sorted rows under headers — presentation only. N records collapsing into
one row with members is a _bundle_ and belongs to `derive` (Hearth's mission chains are
bundles; its catalog taxonomy is sections). The rules, each load-bearing:

- **After sort**, so header counts describe the narrowed population and the default group
  order (first appearance) inherits the active sort. A taxonomy with its own order supplies
  `compare` on the level.
- **Empty groups do not exist** — sections are emitted from actual rows, so narrowing removes
  headers with their rows and filter-to-nothing shows the empty state, never a header
  skeleton. Absence stays neutral.
- **What is finished is a group that begins closed** (`GroupDef.folded`): delivered, past, put
  away. It stands after the others in every order and its heading opens it. A search looks
  inside, one with nothing beside it is open, and the open record's group opens by itself.
- **Headers are not rows**: never selectable, skipped by `onselect`, not
  counted by the count strip. Only one that folds is a stop for the arrow keys. The default shows the label and how many rows are left, and in a
  table what each column comes to; the `group` snippet
  on `Surface.List` replaces it (aggregates read the entry's `rows`).
- **⚑ A hidden document never runs `requestAnimationFrame`.** Anything that has to converge —
  `win.scrollTo`'s passes, the window's own `schedule()` — must
  pair rAF with a `setTimeout`, guarded to run once. This is not a headless-harness quirk: it
  is the suspended-tray webview `wakeInvalidation` exists for, so an rAF-only loop silently
  never converges wherever the app is off screen.
- **⚑ Hierarchy is typography PLUS one-directional indentation.** Each header sits at its
  level's edge; **every row indents one step past the deepest level**, so content is always
  right of its label and the nesting cannot read backwards. The row inset is a per-surface
  CONSTANT (`groupDepth`) — legal because sections are uniform depth, which a tree could
  never claim; per-row indent belongs to rows under rows. Typography still separates the species
  (level 0 a small heading in the primary colour — Hearth's accent-heading move — deeper
  levels uppercase kickers), because indent alone cannot tell a label from a row title.
- **Toggleable grouping is the descriptor being `$derived` from app state** — no mode flag on
  any part.
- **The entry list is flat** (`ListEntry = R | GroupHeader`, branded by a private symbol —
  rows are app-extended, so no property name could be reserved on them) because windowing
  needs one indexable list; ungrouped surfaces get `visible` back unchanged, so flat lists
  pay nothing. **⚑ Sticky headers are deliberately not offered**: `position: sticky` dies
  inside a `translateY`-positioned entry (the transform is the containing block) — a
  structural conflict with windowing, not an oversight.

### L1 — collections

- **Scope is a reactive input** (`scope?: () => S`), never an argument. Call sites stay clean;
  unscoped collections omit it and get a constant key. Compound scopes supply `scopeKey`.
- **Entries are keyed by scope**, so switching scope needs no reset — the old entry stays warm.
- **Reads are pull-based getters** that read `scope()` inside the getter, so Svelte tracks it.
  **No `$effect`** — a module-level store has no effect owner and would need `$effect.root()`
  plus manual teardown.
- **Inflight dedupe lives in a plain `Map`; data lives in `$state`.** That split is what makes
  touching dedupe bookkeeping during render legal.
- **Lazy `ensure()` on read, plus an imperative `prefetch()`** — the same function, two callers,
  so a prefetch and a page mount share one request.
- **`at(scope)` is the escape hatch** for cross-scope reads; the ambient accessors _are_
  `at(scope())`.
- **Eviction is explicit.** No LRU, no TTL.
- **Status is a discriminated union**, not booleans:
  `idle | loading | refreshing | ready | error`. `refreshing` is non-negotiable — it is the
  stale-while-revalidate state, and boolean flags collapse it into `ready`.
- **Writes are optional** on the same primitive. Not every collection writes; bolting writes on
  from outside would be the wrong default.
- **Errors are a typed union**, never a string: at minimum `offline`, `blocked-by-policy`
  (refused by an app policy gate ≠ network failure), `auth-expired`, `validation` (carrying
  _field-level_ detail), `write-diverged`, `unknown`. Adapters normalise via an optional
  `classifyError`.
- **Read errors and write errors are different channels.** A failed `save()` does not mean the
  cache is broken — read failures land in the entry's status, write failures throw.
- **The server is authoritative.** The cache never claims its copy wins; divergence is
  _surfaced_. The store diffs requested-vs-returned and raises `write-diverged` — no backend
  cooperation required.
- **Invalidation policy is defer-until-writes-settle**, collapsed to one reload. A naive
  reload-on-every-event starts a fetch before the write commits and can serve pre-write state.
  Invalidation must be idempotent under event storms (one write can emit several events).

#### Two transports, named by shape (the five-design casebook is `collection/DESIGN.md` — read it before changing `index.svelte.ts`)

The kit is designed for exactly two: **Tauri IPC** and **HTTP + SSE**. The backend's
_language_ sits below that line and is an app choice (Axum, Litestar, …) — naming the axis by
shape is what stops it multiplying. `CollectionIO` is the whole abstraction; both implement the
same four functions and nothing above the adapter can tell them apart.

What differs is physics, not shape: round trips cost 20–300ms instead of ~1–13ms, sessions
expire, concurrent writers are normal, and **events are lossy**.

- **⚑ An adapter over a lossy channel MUST call `onChange()` with no argument on every
  reconnect.** A dropped connection means missed events, so a silent reconnect leaves the cache
  stale with no way to know it is. No new API: every `ChangeInfo` field is optional, so an
  argument-less call already means "something changed, I cannot say what" and reloads every
  declaration.
- **⚑ Reconnect and WAKE are the same obligation.** A suspended webview (a tray app hidden to
  the notification area runs no JS) missed events just as surely as a dropped socket did — the
  channel slept instead of breaking. `wakeInvalidation(onChange, { focus?, every?, debounce? })`
  is `sseInvalidation`'s sibling for it: visibility + focus, debounced because one alt-tab
  fires several signals, and its optional poll runs **only while visible** — a hidden poll
  either cannot run or burns a resident app's idle footprint for nobody. Waking says _that_
  you missed something, never what, which the argument-less call already expresses.
- **`pageSize` and `cap` are transport-scaled.** 500/10k were measured over free transport;
  over HTTP start at ~1000 pages and expect the push-down regime to pay off below 10k.
  Re-measure rather than assuming the desktop numbers transfer.

#### The envelope

- **`cap` is a fetch and memory budget, not a render budget.** Windowing removed the rendering
  cost, so the cap now bounds only how deep a fill reads and how fast the cache grows. Default
  10k; apps tune per query via `SetQuery.cap`.
- **Two regimes, and the collection picks — never the consumer.** A query carrying `search`
  resolves against its base (same declaration, search stripped): base `exhausted` + `matches`
  supplied → answered locally by narrowing the base's rows, no set minted, no fetch, exact
  `total`. Base `capped` → the search pushes down into the set key. Consumers pass `search`
  either way and cannot get the routing wrong.
- **Maintenance is tied to observation.** Live sets are dropped when their last reactive reader
  leaves (`createSubscriber`), after a **grace period** — the subscriber count transiently
  crosses zero during re-renders, and dropping on that crossing splits the brain (the template
  renders instance A while a recreated B takes its place in the map).
- **⚑ Reactive signals must OUTLIVE the instances they describe.** A per-instance signal dies
  with its instance, so every derived that captured it is permanently disconnected when the
  lifecycle recreates the set — bumps land on the new instance, old dependents never wake,
  nobody re-reads, so the new instance is never observed either. Silent, total deadlock with no
  error. This is what makes forget-and-recreate safe at all.
- **A fill halts when its set stops being read** (a `lastRead` stamp per set, checked between
  pages) and self-resumes if a read arrives right after the halt. Superseded fills otherwise run
  to completion behind the current one and thrash the backend's per-query state.
- **Deletion has three tiers**, in order of what is known: we did it (`discard`) · the event
  carries keys (`ChangeInfo.kind: 'delete'`) · neither, in which case the fill must reconcile
  the key interval it covered. Absence is only meaningful inside a range the server enumerated.

### Compare — the third view of a working set

A `Split` puts list and record side by side from 720 px of its **own** width; below that they
take turns. The workbench stacks two records in it interactively; `Compare` shows N of them aligned and read-only.

- **Transposed** — attributes down as rows, entities across as columns. The other orientation
  returns the reader to eye-alignment as soon as there are more than a handful of attributes,
  which is exactly what two panes already fail at, so it would add nothing.
- **`better` is opt-in per attribute, and only the winner is marked.** The kit cannot know
  whether more pages is better; an attribute without a direction is rendered, never judged.
  Ties for best mark every tied cell; a value that is the SAME across all entities marks
  nothing, because "identical" is not a win. Strings never compete; `null` renders an em dash,
  since absent is not zero.
- **Without room for its columns it is a list per attribute**, everybody's value under it. Two
  entities fit a phone as a table, three do not. A chosen order stays, and is chosen on a wider one.
- **A compare view is a TAB, not a toggle** — activating any record must leave it, and in ONE
  navigation (`browse.setMany`). Two `set` calls make "record selected, compare still open" a
  real state the back button can land on. **And exactly one tab may read as active**: pass
  `TabStrip.selected={null}` while the detail region shows something that is not a record, or
  the record tab stays lit beside the compare tab and the strip lies about where you are. The
  record's selection stays in the URL untouched, so returning is one click.
- **Placement is the app's**, like `Wizard`'s host: a mode over the detail region, a synthetic
  tab, or a shareable `?compare=a,b,c` route. `entities` is a plain array, so the tab strip is
  the natural feed but not a wiring — which is what lets one record be compared across two
  snapshots, where no tabs exist.
- **Clicking an attribute sorts the COLUMNS by it** — best-first, then reversed, then back to
  the given order. The third state is the point: the entity order is the app's (usually tab
  order), so a sort you cannot undo would destroy it for the session. Missing values sink in
  both directions, because reversing must not promote a blank to a winner.
- Values go through the kit's formatter, so `format`/`scale` behave as everywhere else. ⚑ Pass
  `useGrouping: false` for years — a locale-aware formatter will otherwise render 1984 as
  `1.984`.

### Lists and tables — one description, four forms

- **`form` is how the rows are drawn, never what they are**: `list` (the default), `rows`
  (aligned values without headings), `table` (headings, sorting, totals), `tiles`. Climb only
  when the job needs it: a table is for people who sort, add up or type into it.
- **A list narrower than 560 px is a list, whatever form it was given.** Its own width decides.
  `title`, `subtitle`, `badge` and `trailing` of the `Row` are what it shows then, in this order,
  so that dates and amounts end at one edge down the list. Every row has them, a table's too.
- **A table gets the page while nothing is open.** Give `Surface.Split` its `detail` only then: beside
  a record the list has 24rem, so the table is the list there by itself, and closing the record
  brings the table back.
- **A column is described once** (`Column`): its `value` is what is sorted and added up, its
  `kind` is how that is written. Reach for `kind` and `unit` before `text`, which only changes
  the words, and for `text` before `cell`, which is for something to press or draw.
- **⚑ Widths come from the texts of all rows, not from the browser.** Rows are laid out one by
  one so that a long list can draw only what is visible. A width measured from the visible ones
  would jump while scrolling.
- **The first column says what the row is.** It cannot be switched off and stays in place while
  the rest scrolls sideways.
- **What has no value stands last, up or down.** Nothing is not a low value. It is a dash,
  read out as "Not set": in a column where most rows have none, a word would drown the few that have.
- **Another order, search or filter begins at the first row**, however far the list was scrolled.
- **The order is one field of the address**: a named order of the descriptor, or columns
  (`-price,name`). A third press on a heading lets go of it.
- **Which columns are shown is a preference, not a place**: `columns` and `oncolumns` on
  `Surface.Root`, stored by the app. Without `oncolumns` there is nothing to choose.
- **A cell that can be typed over (`edit`) reads as text until it is entered**, and is stored
  when it is left. What was refused stays, with the reason. It is for a few plain values; a
  record with rules of its own has a form.
- **`move` puts a row elsewhere**, and only while the list is in its own order, whole and
  ungrouped: a place among some of the rows says nothing about all of them.

### Rows under rows

A row may open more rows **like itself**, in the same columns: variants, members, a tree.
`under` in the descriptor says which.

- **⚑ Never its details, fields or buttons.** Those belong beside the list, in a `Split`, and on
  a phone on a page of their own. Opened under the row they push every other row away and cannot
  hold a form. `Facts` and a `Card` are what the pane is made of.
- **The parent shows how many it holds**, so nobody opens it to find out.
- **A search opens the way to what it found** and leaves out the rest. A parent that fits by
  itself keeps all its rows. Every level is sorted alike.
- **`createExpansion(mode)` is page-local, never the URL**: selection is a state you were _in_,
  opening is looking around, and back must not walk through it. `'many'` is the default, `'one'`
  is for long ones.
- **⚑ The pressed row keeps its place on screen** when another one closes above it, as far as
  the list can scroll.

### Filters — a button, or words

Both read the same facets, and each list picks one (`filters` on `Surface.List`).

- **`button`** (default) for a narrow list, or one whose rows are all of a kind. The order
  stands in its panel.
- **`words`** for a large set with many facets: what is active stands in the search field and
  can be taken out there. Typing searches at once and offers the filters it could mean.
- **Counts are taken against the search and every other facet, never their own.** A filter found
  by typing its name is counted without the typed letters, since taking it empties the search.
- **A value that would leave nothing dims and stays where it is.** Values of one facet add up,
  facets narrow each other.

### The workbench — a working set over a Split

Selection grows a CURATED SET: list + tab strip + pane(s). Settled in the demo catalog's
prototype before any of it froze here.

- **Two authorities, never merged.** ACTIVE is the consumer's, in the URL (a `one` browse
  field — push history, back means "the item I was on"). The TAB SET is a `createWorkset`
  instance at the app's module scope — workspace state like expansion: survives navigation,
  never history. `TabStrip` reads active from the surface context and never stores it.
- **Preview-vs-pinned is what stops tab garbage.** Click previews — ONE slot, replaced by
  the next click; a rapid SECOND activation of the same key pins (`workset.activate`).
  ⚑ **Not a `dblclick`**: the first click navigates, the re-render recreates the element the
  browser counts clicks on, and the pair never completes — it worked when scripted and failed
  under a real double-click, the exact shape of bug synthetic events hide. Timing state
  survives because it is state, not DOM, and Enter-twice now pins for keyboard users too. Closing returns the neighbour; the CONSUMER applies it
  to the URL (`onactivate`). A closed item can come back via `history.back()` — the strip's
  URL sync re-materialises it as a preview, deliberately.
- **The strip owns the URL→workset sync**, untracked with a plain-variable guard. ⚑ This is
  load-bearing, not style: `select()` reads workset state, so an unguarded sync effect
  tracks the workset itself and re-runs BEFORE a pending `goto` lands — resurrecting
  just-closed tabs from the stale URL. The trap is invisible at the effect's call site;
  owning the sync in the strip means consumers cannot re-hit it.
- **Gestures are the kit's, wiring is the app's** — each callback writes app browse state,
  and omission removes the control: no `onbelow`, no split button; no `onback`, no back
  button. An empty workset renders no strip at all.
- **⚑ Tabs follow BROWSER-TAB convention, and the roles oblige it.** The strip declares
  `role="tablist"`/`role="tab"`, which promises arrow-key navigation and a roving tabindex —
  declaring the roles without the interaction is worse than not declaring them, because a
  screen reader then announces a tab list the keyboard refuses to drive. So: arrows move
  focus, Home/End jump, **Delete closes** (the APG gesture; Ctrl+W belongs to the browser and
  a desktop shell can bind it, which makes it the app's), **middle-click closes** as it has
  in every browser since tabs existed, and activation is **manual** (Enter/Space) rather than
  automatic-on-focus, because activation navigates and arrowing across five tabs would push
  five history entries. `role="tab"` sits on the FOCUSABLE button, never a wrapper — a role
  on a non-focusable div silently drops out of the keyboard order. Controls INSIDE a tab are
  `tabindex="-1"`, like a browser's close button, or every tab would cost three Tab presses.
- **The split control is revealed on hover, or kept on the ACTIVE tab** — a control repeated
  on every tab reads as noise past three of them, and splitting is a deliberate act rather
  than a per-tab affordance (browser tabs treat their close button the same way). Toggled by
  OPACITY at a fixed size, never by width: an animated width reflows the strip under the
  pointer you are aiming with.
- **`Surface.Tab` is the tab chrome, and both the strip and the app use it.** An app's
  trailing content has to READ as one of the tabs; hand-copying the border, the
  `border-b-card` blend and the roles is the `Bar` lesson waiting to happen, and it had
  already produced a compare tab whose `role` sat on a non-focusable wrapper. One component
  means an app tab cannot drift from a record tab, and gets scroll-into-view and the
  focusable contract for free.
- **`TabStrip.trailing` is pinned right**, for chrome that belongs to the working set without
  being a member of it — a compare tab, a layout toggle. A trailing slot rather than a workset
  entry precisely because it carries no key.
- **⚑ Collapse is ONE control with ONE position — the supporting pane's model, mirrored.**
  Both halves are the kit's, driven by ONE fact on `Surface.Root` (`collapsed` +
  `oncollapse`, published through the surface context because `Split` and `List` are
  siblings the app wires, not a parent and a child a prop could bridge). HIDE is a panel
  glyph leading the list's own header (containment: it acts on the list); collapsed, `Split`
  renders a **48px rail** — card-shaped like the list it stands in for, the whole strip one
  button — with the same glyph in exactly the spot the header had it (centred 24px in, in the
  bar row), so the target never moves. **This superseded the asymmetric docked handle**
  (2026-10): a slim tab in the gutter that reserved nothing won every cost argument and lost
  the one that mattered — it was hard to find, and its two halves (a half-button in the
  header, a tab on the edge) did not read as one control. Placements tried before it: a 12px
  seam, the same seam weightier, a 36px rail with a square handle, the dock. What brought the
  rail back was `Surface.Supporting`: a collapsed pane that names itself is worth 48px, and
  the kit's two collapsible panes now behave identically. Controlled, so the state's home is
  the app's call; omit `oncollapse` and neither control exists. `md:`-scoped, because below
  that the panes already take turns being the whole page.
- **The second pane is a PROJECTION by key** (`byKey` reads ALL rows, pre-filter), stacked
  BELOW the first — stacking costs height, not width, so no breakpoint gates it. It is
  independent of the tab set and lives in its own URL param: a compare is a shareable
  state, back closes the split before the selection, and the pane survives both a search
  that empties the list and its own tab closing. It acts as a persistent comparison anchor
  across selection changes.
- **Selection is followed into view by `Surface.List` itself**, with no prop: `win.scrollTo`
  computes the offset from measured heights, so it works above the threshold where the target
  row is not in the DOM and `scrollIntoView` has nothing to call. `nearest` means an
  already-visible row never moves; the retry is keyed on `status`, never on the entry list,
  because reading entries tracked reaches the collection's lazy `ensure()`.

### Supporting — the pane beside the work

Material's _supporting pane_ canonical layout: a main pane that holds the work, and a pane on
the right that only means something beside it (Starlume's mission preview next to its patch
settings; the demo's loan preview next to `/preferences`). Standalone — the first consumer is
archetype E, with no collection to give a `Surface.Root`.

- **⚑ The toggle has ONE position, in every state and both modes**: the top-right corner,
  centred 24px in from the edge, in the bar row. Open, it ends the pane's header;
  collapsed, the pane shrinks to a **48px rail** — one button, the glyph in the same spot, the
  pane's title running down beneath it. `Split`'s list collapse is the same control
  mirrored (it replaced a docked edge tab nobody could find). The rail costs 48px while
  collapsed; that is the price of a hidden pane still saying what it is.
- **Docked vs sheet is decided by the CONTAINER** (Material's 840 expanded threshold, applied
  to the box), as everywhere in the kit: the nav rail spends width, so the window size is the
  wrong question. Docked, the pane takes Material's 30% (360px floor, 640px ceiling).
- **⚑ Two open states, on purpose.** Docked, `open`/`onopen` are the app's (controlled — a
  stored preference, usually). As a sheet the pane covers the work, so its state is the
  component's own and starts closed: narrowing the window must never bury the main pane
  under a pane opened on a wide screen. Widening drops the sheet state.
- **`flush` is for `Section`s in the pane**: they bring their own padding, and the lines between
  them run from edge to edge.
- **The sheet is modal within the box, not the window**: scrim and `role="dialog"` scoped to
  the component, the main pane `inert`, Escape and the scrim close it, focus goes in and
  returns to the rail.
- **The seam resizes when `onresize` is supplied** (Material's pane expansion; omitted → no
  handle). Its named variation is Starlume's: the main column hugs capped content and the
  preview wants the rest, the inverse of a fixed 30%. The rules:
  - **Width is the app's, like `open`** (`width: number | null`, `null` = the default).
    Clamped at RENDER — neither pane below 360px — and never written back by a window
    resize, so a stored width survives narrowing and comes back on widening. The 640px
    ceiling bounds only the default; a dragged width may exceed it.
  - **Committed once per gesture.** The live width is local while dragging; `onresize`
    fires on release (and per key press), never per pixel — a stored preference would
    otherwise write localStorage at pointer rate. A click without movement writes nothing.
  - **APG window-splitter contract**: a focusable `role="separator"` (Svelte's lint does not
    know a focusable separator is a widget — the ignore is deliberate), arrows step 16px
    (Shift 64), Home/End jump to the limits, Enter collapses and hands focus to the rail.
    Double-click resets to the default — the editor convention.
  - **Drag-to-collapse**: released below half the floor, the drag closes the pane (the pane
    fades while that is the outcome) and KEEPS the stored width, so reopening restores it.
  - **Shape**: a 10px hit zone starting ON the border and running into the pane — never
    left of it, where the main pane's scrollbar sits flush (a straddling zone stole its last
    6px, so grabbing the scrollbar started a resize) — with Material's 4×48 pill over the
    border line, always drawn — `Split`'s rule that height makes a splitter findable and width is pure cost,
    plus the lesson of this pane's toggle: an affordance you must hover to discover is one
    people miss. No snap anchors: Material offers them, but no consumer has named a detent.

### L1 — browse state

- **URL-backed. Never in-memory.** In-memory state can never be restored by `history.back()`;
  that is structural. Back must mean _the state I was just in_, never _one level up_.
- **History discipline is baked in so a consumer cannot get it wrong:**

  | Change                            | History entry                              |
  | --------------------------------- | ------------------------------------------ |
  | selection (open a record)         | yes — route, or a param for catalogs       |
  | list ↔ table mode, filters, sort  | yes — `pushState`                          |
  | search typing                     | **no** — `replaceState`                    |
  | **expansion** (open a row)        | **no** — page-local; transient exploration |
  | sidebar collapsed, theme, density | no — preferences, not navigation           |

- **Facets encode as repeated params, canonically ordered**: sort values within a param, sort
  params by name, **omit defaults**. Without canonical form the same filter set yields different
  strings and back/forward fills with false entries.

### L1 — scrolling to something

- **One way to scroll, for the kit and for apps.** `scrollToElement(el, { align, move })` for
  something at hand; `createScroller()` for a box, passed to a part as `scroll` or attached to
  any other box with `{@attach scroll.connect}`. Then `scroll.to(key)`, `toStart()`,
  `toEnd()`. Never `scrollIntoView` or `scrollTop` in a part: a list draws only the rows in
  view, and smooth differs from browser to browser.
- **A new part that scrolls what an app puts in it takes `scroll`.**
- **Smooth when the view moves because of something done elsewhere**, so the eye can follow: the
  open row after Back, the other end of a link. **At once when a view opens, and for keys that
  are held down.** Less motion asked for is always at once.
- **It gives way**: a wheel, a finger or a press in the box ends the movement.
- **A heading that stays over the content** is told by `scroll-padding-top` on the box.

### L2/L3 — components

- **Composable by omission, never rearrangement.** `<Surface.Root>` owns state, parts read it
  from context (`getSurfaceContext` is public, so an app-authored part reads the
  same seam the kit's parts do). Omitting `<Surface.Toolbar>` is not merely
  supported, it is the default; moving it below the list is not supported at all.
- **The shell follows the same contract.** `Shell.Root` owns the frame decisions (rail vs
  bottom bar, labels, safe-area) in context; parts read them, and an app's custom part reads
  `getShellContext()` and stays in sync with the frame for free. **There is no `strategy`
  flag on the parts**: mounting `Shell.BottomBar` is what makes the rail yield the narrow
  widths, so rail-only is the _omission_ of a part — a mode flag would be a second fact that
  could disagree with what is rendered. `AppShell` is the default arrangement (its `strategy`
  prop gates the _mount_); an app with a frame opinion composes the parts itself, like
  apps/demo's root layout does.
- **An app without the system's title bar passes `bar` to `Shell.Root`**, with `Shell.WindowBar`
  in it. The bar then says where the user is and has the search over everything, the fold button
  and the bell, and the sidebar leaves out its own; no page repeats its title under it. The app
  gives the window's buttons their work (`WindowControls`), the kit knows no Tauri. On Windows
  `maximizeButton` is the app's place to lay a native button over ours: only the system's own
  answer opens Windows 11's layout menu, and since the page then sees no pointer there, the app
  sets `maximizeLit`. A height counted from the window's takes off `--window-bar`.
- **The bottom bar's default is stibu's arrangement**: the hero (start) item dead centre, at
  most five slots (the thumb rule), and a **More** slot at the outer right when something does
  not fit. More opens a `Sheet` right above the bar, never a page: it is a step on the way, not
  a place to be. `more` is what the app adds to it, the things a phone reaches nowhere else since
  the rail is gone (settings, notifications); with any, there is a More slot even when every
  section fits. The slot is lit while the user is in something behind it and shows the sum of
  their badges, so an unread count stays in view. `NavItem.owns` is the general hub mechanism,
  stibu's Finanzen case. `hero`/`slots` tune the split; explicit `items` replaces it.
  `NavItem.badge` is a reactive count getter: the app supplies the source, the shell has no data
  opinion.
- **Absence must be neutral.** Root's defaults are "no filter, no sort override, no mode", so a
  missing part means nothing is applied — never a filter active with no UI to reach it.
- **Every text comes from the kit, complete in English and German**, chosen by the message
  locale. An app passes `labels` only for what it words differently, or a whole set for a third
  language. A new text goes into both sets in `context/labels.ts`. **No separators, no dashes,
  no trailing dots**: one fact, or a sentence. A test refuses them.
- **Values are written by kind, never by a format string.** `kit.format.money(v)`, `.age(t)`,
  `.change(x)`. A missing value is a word (`labels.notSet()`), never a dot or a blank. Only in a
  table, `Compare` included, it is a dash (`table/NoValue.svelte`).
- **Two locales in context, not one:** _message locale_ (language of text) and _formatting
  locale_ (numbers, dates, 24h vs 12h, decimal separator, week start). They are independent —
  an English UI with German formatting must be expressible. Words follow the first,
  including "5 minutes ago" and the names of months; figures follow the second.
- **The kit owns date/time/number inputs.** Native `<input type="time">` follows the _browser's_
  locale, not the document's, and nothing overrides it — that is unfixable in a browser app.
  Wrap bits-ui's `DateField`/`DatePicker` and inject the formatting locale, because **bits-ui
  defaults to `en-US`** and an omitted prop silently reproduces the bug. A number input is
  hand-rolled (bits-ui has none) via `Intl.NumberFormat`.
- **A size is a whole set, and no part has a size of its own.** Comfortable (the default),
  compact, and touch, which any touch screen gets whatever is chosen. Touch draws controls at
  40px and lets them be hit in 44: a button that is not a `Button` takes `vk-control` for that,
  and a bar with controls at its edge takes `vk-bar`, which gives them equal space beside and
  above. Heights and insets are
  `h-(--control)`, `h-(--chip)`, `min-h-(--row)`, `h-(--bar)`, `px-(--pad)`, `gap-(--gap)`; type is `text-xs`
  (caption), `text-sm` (body), `text-base` (title) and follows the set. Other gaps are 2, 4, 6,
  8, 12, 16, 24, 32 or 48.
- **Corners go by what they round:** `rounded-sm` controls, `rounded-md` fields and menus,
  `rounded-lg` cards and dialogs. **Only a status badge is a pill.**
- **A badge with a dot says how something stands now, a filled one what kind it is.** "Up to
  date", "Running" and "Paused" take `dot` in their status map; "Reply" and "Video" do not.
  `badgeLook` is the one source for both.
- **An app gives a neutral and one accent; the kit derives every other colour** and solves its
  contrast (`theme/palette.ts`, tested). `veelume-theme` writes the app's `theme.css`; nobody
  edits the numbers in it. Status colours are the kit's and the same in every app. A colour only
  one app needs is `--extra name=hue`.
- **Fill and text of one colour are two values.** `bg-primary` is the accent, `text-primary` its
  readable form; the same for `success`, `warning`, `destructive` and `info`, each with a
  `-tint` for quiet grounds. Never build a tint with an opacity (`bg-warning/15`): only the
  generated ones are solved for contrast.
- **The accent's tint (`bg-accent`) means selected or on, and nothing else**, but for the one
  `LeadCard` a page may have. Hover is `bg-muted`.
- **Every card looks the same, and none sits in another.** Raised, a thin outline, no shadow.
  What matters more stands out by its size: several `Figure`s share one strip (`Figures`, a field
  for each) instead of having a card each.
- **A colour never says it alone.** A figure's note says in words whether it is good news, and
  every part of a `StackedBar` is named and counted. Good and bad differ in lightness, tested for
  red-green blindness. An app's own hues share one, so two can look the same: `veelume-theme`
  names such a pair.
- **Bars under each other end level.** Words longer than a percentage get the same `textWidth`
  in every row.
- **Fields are `border-input bg-field`:** white with an outline in light, filled in dark.
- **Icons are asked for by meaning** (`icon="delete"`). Every `icon` prop also takes a component,
  for what only one app has. The solid weight marks the selected place and a status.
- **Headings are in sentence case.** No uppercase, no letter spacing.

---

### L2 — actions and bars

- **The invariant is POSITION.** The one forward action sits top-right on every
  surface. Tiers are **data, not snippets**, so no screen can invent its own
  arrangement: `① primary` (the solid accent, one per page or dialog) → `② secondary` (grey) →
  `③ overflow` (`⋮`, rare/destructive, rendered only when non-empty), left to
  right in a right-aligned cluster.
- **⚑ Four owners of chrome, and the control's owner decides its bar.** This is
  the placement test — apply it per control, not per screen:

  | Owner                          | Examples                                      | Bar                                                |
  | ------------------------------ | --------------------------------------------- | -------------------------------------------------- |
  | the **list**                   | search, filters, sort, "New …"                | `Surface.ListHeader` — _inside_ `Surface.List`     |
  | the **record**                 | back, title, save, overflow                   | `PageHeader` with `onback`, inside the detail pane |
  | the **page**                   | title, views, the year or account it is about | `PageHeader`, above both panes                     |
  | the **surface** (neither pane) | list↔table, import/export                     | `Surface.Toolbar`                                  |

  **The default is two bars, not three.** Most surfaces have an empty third
  bucket, omit `Surface.Toolbar`, and spend its height on rows. A toolbar is an
  escalation you can justify control-by-control, never a frame you start from.
  A "New …" is _not_ surface chrome — it creates a row, so it is the list's.

- **Search and filters live inside the list, and the containment is the design.**
  A page-level bar produced three defects at once: the controls sat at the page's
  left edge while the list they filtered started further in; they survived into
  the detail view on a narrow screen; and the bar needed a title to justify its
  width, duplicating the nav rail's label. A child of the list is aligned with
  it, hidden with it, and has no page to name — none of the three is reachable.
- **`Surface.Toolbar` has no `title`.** The nav rail already names the surface.
- **Tabs never filter a list.** They hide rows a search would then not find, and it looks as if
  there were two pages. What is finished is a folded group at the end of the same list, any
  other part of it is a facet, and a year or an account is the page's `scope`.
- **A record's header is the same on every view.** It holds what is about the whole record: its
  views, its forward action, its overflow, and Save and Cancel while it is edited. What belongs
  to one view stands in that view, as the `action` of its `Section` or of its `NothingYet`: a
  button that comes and goes in the header moves everything beside it. `PageHeader` keeps room
  for a name and for Save, so the views also stay from one record to the next.
- **All three bars are `<Bar>`** — one class string, so height, inset and
  control size cannot disagree between a list and a record. This was three copies
  held together by a comment and it drifted by 13px; a comment is not an
  enforcement mechanism.
- **A record's title lines up with what is under it.** Beside its list there is no way
  back, and no empty space where the button would be. The button comes where list and
  record take turns, and there the whole layout changes, so the title may move.
- **Sub pages and views are two things.** Sub pages of a section are `NavItem.pages`:
  the sidebar lists them under their section, with a `count` where it helps, and keeps
  them there while a record is open. Folded, the icon leads where the row does, and the
  sub pages stand beside it: by resting on it, with the keyboard, or with a tap. Tabs in a
  `PageHeader` always mean another view of THIS page or record, never another page of
  the section. They sit in the middle and take the row below when they do not fit.
- **On a phone the main action keeps its words**, since a lone check mark does not say what it
  does. The others shrink to icons, and go behind More where the title would have no room. Next
  the main action drops its icon, then the title gives way, a record's onto a second line. Where
  a label is long for another reason than its verb, `short` is what a phone shows: "Save" for
  "Save 3 changes". German is the measure: "Rechnung erstellen", "Bestellungen",
  "Rechnungsnummer" stay whole at 360 px.
- **A label in the bottom bar is never wider than its slot.** All of them get smaller until the
  longest fits (`shell/room.ts`), also for enlarged text. The slots stay equally wide: room taken
  from the neighbours moves the icons apart unevenly and the hero out of the middle. A long word
  goes in a slot between others, not at an end, where a display has its round corner.
- **⚑ The edge of the window is not the edge of what can be seen.** A status bar, a gesture
  handle and round corners cover it, and a screenshot shows none of the corners. What stands at
  an edge keeps `--safe-top` and `--safe-bottom`, never `env()` by itself: on a touch screen the
  bottom one is at least 12 px, since a phone without the handle reports 0 and its corner then
  hides the first letters. An app that can ask the device sets `--corner`, and larger corners get
  more. The bottom bar has `--corner-room` instead, above and below, so that its content stays in
  the middle. What opens from a control passes `edges()`. Check the wide layout too: on a tablet
  the rail stands under the status bar, and the taskbar covers the lower edge of rail, content
  and toasts.
- **`--safe-top` includes the title bar.** What opens over the page ends under it, and the bar stays
  in reach over a dialog's shade: the window can always be moved, minimized and closed.
- **On a phone the title is the way sideways.** A page's title opens a list of the
  section's other pages; a record's title opens one of the other records (the
  surface's rows that have an `href`, or `others`). A record with several views puts
  them in the bottom bar in place of the sections, five or four and More, and Back
  brings the sections back. A record with one view leaves the sections alone.
- **A list opens where it was asked for.** Tapped at the top, it drops down from the
  title or the year; tapped in the bottom bar, it comes up as a `Sheet`. Never a tap at
  one end of the screen answered at the other.
- **`Segmented` sets a value and never takes you anywhere.** It is for a setting or a
  form field. Moving between views is `PageHeader`'s `views`, the year or account a
  page is about is its `scope` (a word beside the title that opens the others, since
  the values are data and grow), and narrowing a list is a facet.
- **A view with an `href` is a link, one without is a local tab.** Give views an address
  where a reload or a shared link should land on them.
- **The start page of an app under a path sets `NavItem.exact`**, or it stays lit
  everywhere, since every address is below its own.
- **The user may fold the sidebar's labels away**, and that is remembered per app under
  `Shell.Root`'s `foldKey`, apart for wide and narrow windows.
- **Every button is one control high.** `size="icon"` only makes it square.
- **A collapsing label needs an icon.** Hiding the text below a breakpoint so a
  neighbour keeps its width renders an _empty button_ when the action has no
  icon. Collapse conditionally, never unconditionally — `Actions` itself only
  collapses a label whose action carries an icon.

### L2 — overlays, one job each

| It is                       | Part                           | A press outside           |
| --------------------------- | ------------------------------ | ------------------------- |
| a word about a button       | `data-tip`                     | is no press on it         |
| how a value came about      | `Explain`                      | closes it                 |
| a helper tied to a control  | `Popup`                        | closes it                 |
| things to do with this      | `ActionMenu`, `ContextMenu`    | closes it                 |
| making something new        | `Sheet at="side"`              | closes it until one types |
| a decision that cannot wait | `Dialog`, or an action's `ask` | closes it until one types |
| what an action came to      | a toast                        | does nothing              |
| what a field offers         | `Popup through`                | closes it and is a press  |

- **⚑ Every destructive action names its guard**, and the type refuses one without.
  `{ undone, undo, done }` for what can be brought back: it happens at once and a toast
  takes it back. `{ ask, because }` for what cannot, or is heavy. `'own'` when the action
  opens something that asks. There is no default, since only the app knows which it is.
- **Actions are made for the record they are given, not for the one that is open.** An undo
  runs later, when another may be. Hence `closers(loan)`, for the menu of a record and of a
  row alike.
- **A part that shows an action runs it through `Guarded`**, never by `action.onclick`. A
  new part that forgets it deletes without asking.
- **A dialog with something to do names it as its `action`** and builds no buttons. A verb alone in
  a row looks lost and leaves no visible way out.
- **A question names the thing and its button is a verb**: "Delete the draft for Dune?", with
  Delete and Cancel. Never OK or Yes.
- **In a menu every item has an icon or none is drawn**, what destroys comes last and apart,
  and a shortcut stands beside its item.
- **A menu opens by its control at every width.** Only the one at the pointer becomes a sheet
  on a phone. Nobody can see that one, so what is in it is also somewhere else.
- **No `title` attribute.** The browser's tooltip is slow, cannot be reached by key and knows no
  shortcut. A tooltip that only repeats what can be read is not shown, so one may always be
  given. What somebody must read is no tooltip.
- **Escape goes one step at a time**, and the focus returns to where it was.
- **⚑ Back closes what is in front before it leaves the page**, as Android users expect. A
  new part that opens over a page calls `backCloses` (`popup/back.svelte.ts`), and a form's
  guard asks only when nothing is open. An app that goes back by itself, with
  `history.back()`, closes its dialog first.

### L1/L2 — the keyboard

- **The keyboard is the floor, the mouse the bonus.** F6 goes from area to area, Tab through
  what is in one, and a list, a table or tiles are one stop. A new part that fills an area of
  the page carries `data-region`; of nested ones the outer counts.
- **In a list the arrow keys move and the record beside it follows**, once they rest. Where
  list and record take turns nothing follows, since that would take the list away. What stands
  in a row (a link, a toggle, a cell) has `tabindex="-1"` and is reached with the right arrow
  or F2. A row carries `data-key`, what takes the focus in it `data-open`.
- **When the row with the focus goes, the next one has it.** After deleting, the arrow keys
  still work.
- **An app declares its shortcuts in one file, imported by the root layout**, so that the
  settings list them all. An action carries its `shortcut`; the part that shows it answers the
  key while it is on screen and shows it. `bindShortcut` is for what is no action,
  and `{@attach pageSearch}` gives the search key to a field that is not over a `Surface.List`.
- **⚑ The search key is Ctrl+Shift+F in a browser and Ctrl+F in a window of the app's own**,
  which the app says (`setKitContext({ ownWindow })`), never the kit. Read `kitKeys.search`, do
  not write the keys out. On a page without a search field it opens the palette.
- **⚑ A shortcut that cannot be is refused where it is declared**: what the browser has, a
  letter alone, Ctrl+Alt (it writes signs), and what is taken in the same place. While a dialog
  is open the page behind it answers nothing.
- **Ctrl+S is not taken.** Save is a button that says how much is open.
- **The palette finds what the page's own `Actions` and the list's action offer**, so they need
  no second list. `Shell.Palette` gets the app's `records`, and `actions` that work
  everywhere.

### For everyone

- **A page has one `h1`, and the document takes its title from it.** `PageHeader` names the
  document, an open record before its page; `Shell.Root` sets the section's name and the
  document's language. An app writes neither.
- **What is open says so:** `aria-current` on the row's link or button, never only a ground.
- **A live region is there before its text.** One that arrives together with its text is often
  not read. `Notify.Toasts` keeps its own mounted; do the same for anything that reports.
- **A visible word is part of the name.** An `aria-label` that says something else breaks voice
  control. A count on an icon button belongs in its label.
- **A role holds only what it may hold:** options in a listbox, tabs in a tab list. A status line
  stands beside it. What only a mouse needs there is `aria-hidden`, if the keys do the same.
- **Heights and icons are in rem, and every width a part decides by goes through
  `breakpoints.room(width)`,** so larger text gets the narrow layout and is not cut off. Read a
  size in script with `sizeOf`, never by parsing the property.
- **A contrast theme drops grounds and shadows.** `styles.css` turns focus and `aria-current` into
  outlines. A mark that speaks by its fill alone has to be listed there; one inside a track
  takes `data-fill`.
- **Motion that carries nothing stops**, in `styles.css` for CSS. Script asks `access.still`,
  never the media query: the user may have said so in the app.
- **`Settings.Accessibility` is in every app's settings.** One section without props: contrast,
  status colours, text size, motion, messages that wait. The choices are the kit's (`access`) and
  apply themselves; an app only draws the section. A new need of this kind goes there.
- **`theme.css` carries the other colour sets** (more contrast, blue and orange, both), written by
  `veelume-theme` and tested. A part that is only a ground or a wash gets its edge under
  `[data-contrast='more']`; the empty part of a bar takes `data-track`.
- **What can be dragged can be pressed.** A handle opens a menu with the places to go to
  (`RowHandle.places`), for those who cannot hold and pull.
- **A message with something to press stays 15 seconds,** and with `access.messages` until it is
  closed.

### L2 — forms

- **A form saves in one of two ways, never both.** `together` (the default): changes collect,
  Save says how many, Discard drops them. `as-you-go`: each value is stored when its field is
  left or Enter is pressed, and the field itself says that it is being stored, was stored or
  could not be. Together is for a record that only makes sense as a whole, as you go for values
  that stand alone, such as settings.
- **Yes or no follows from that.** What takes effect at once is a `Switch`, what is saved with
  the rest is a `Checkbox`. `RecordForm` picks the right one for a `boolean` field.
- **Save obeys the actions rule**, never the foot of the form: `recordFormActions(form, kit)` in
  the bar the record owns (`placement="host"`), or top right of the form where nothing is around
  it (`placement="own"`). Once stored, Save itself reads "Saved" until the next edit.
- **Nothing typed is lost.** A failure keeps the input and offers to try again. `LeaveGuard` asks
  before a page with open changes goes away, and its `ask()` does the same for a panel that
  closes. `keep` holds a draft on the device across a reload, for forms that take a while.
- **A check says what would be right**, and speaks when a field is left or on Save, never on the
  first key. A save it refuses leads to the first field concerned. Checks are the app's
  (`checks` by field name); what only the server knows comes back as a `validation` error with
  `fields` and stands in the same place.
- **A diverged write is a question at its field, not a warning.** `form.undecided` names what
  is stored differently by now; saving waits for the answers. The texts say that the value
  changed, never that somebody changed it: it may have been the reader, on another device.
- **A field describes its value, the kit draws it.** `unit` stands beside the value, `inherited`
  shows faintly what applies while the field is empty, `calculated` fills it with what the app
  worked out and marks it until somebody types their own. `readonly` may depend on the record.
- **Only what may be left out is marked**, in words. Never a star, never a hint that stands in for
  the label.
- **One column.** `half` is for short values that belong together, on a phone as well. `cards`
  gives every section its own card.
- **Which control:** `Segmented` for a handful that all stay in sight, `RadioGroup` where each
  should be read, `Select` for more than fit, `Combobox` where people type what they look for
  (a number known by heart, a search on a server), `reference` where finding a record needs a
  dialog. The options are the same `SelectOption` throughout, so changing over is a data edit.
- **`onchange` is a value to store, `oninput` is every key.** A text or number reports
  `onchange` once, on leaving or Enter. Text that is no number never becomes an empty field.
- **`EditableRows` is for a short list that is all fields**: the row is stored when it is left, is
  locked meanwhile, and may find a new place. Long lists stay a `Surface.List` with a detail.
  Narrower than 560 px it is a list as well, and a row opens its fields in a sheet: a table on a
  phone cuts its values off or scrolls sideways. `line` says what a row reads like there.
- **An order the user sets has a handle**, dragged or moved with the arrow keys
  (`EditableRows move`). `reorder/` holds the behaviour for every list that gets one: the new
  order shows at once, a move that was not stored goes back and says so at its row.
- **Files come through `FileDrop`, dropped or picked.** Alone it is a box, around a view it takes a
  file anywhere on it and shows itself once one is dragged into the window. It refuses what does
  not fit, by name and with the reason; the app sends the rest and shows a `Progress` each.
  While one is on the page, a file dropped beside it does nothing, where the browser would leave
  the app to open it. **A Tauri window needs `dragDropEnabled: false`**, or it keeps the
  files to itself on Windows.
- **A field that selects its text on entering clears that on leaving.** Browsers go on reporting
  the text as selected, and a translator then offers itself.
- **A field's look is `vk-field`, a box to tick is `vk-check`.** An app's own control takes them
  too, and is tied to its `Field` by giving both the same `id`.

### L2 — what renders is declared by the descriptor

Chrome is not switched on by flags on the component; it follows from what the
surface says it can do. `searchIn` present → a search field. Facets or sorts →
a filter button. An `action` → a button. **None of them → `ListHeader` does not
render at all and the list keeps the height.** "Avoid a bar unless it earns its
space" is therefore a mechanism, not a rule someone has to remember.

Same principle for the count strip: it appears **only while narrowing**. Against
an unfiltered list "34 results" restates the list and costs vertical space on
every surface forever; against a narrowed one it answers the question just asked.
A list whose `header` snippet replaces the band **owns the count**, and the strip does
not render.

**Load more is a bar of its own at the list's foot**, whenever the source reports more
(`hasMore` with `onloadmore`), narrowed or not. It stays in view rather than following
the last row: with ten thousand rows held, nobody reaches the end to find it.

**The other states come from `state/`.** The list tells them apart by itself: bars while
the first rows are on their way (`sample` for a `row` that needs more than a `Row` has),
`Failed` when there is nothing to show, `NothingMatches` with the filters' names while
narrowing. The page only gives `empty`, the words for when nothing exists yet. Rows that are
already here stay through a refresh and through a failed one, which says so above them.

### L2 — charts

- **A chart has a scale**: a few faint lines with round numbers, always from zero, so every value
  can be estimated without pointing at it. Only `Sparkline` has none, because it stands under
  the number it belongs to.
- **The first series is the point and wears the accent.** The others are what it is compared
  with: grey, told apart by their dashes, named in the legend. A chart with several things of
  equal weight is not built in; a table compares those better.
- **`null` is not zero.** A line breaks there, a bar is left out, and the card says "No value". An
  app passes `null` for a month still to come.
- **Numbers are described, never written, by the app**: `kind`, `digits` and `unit` as on a
  table's column. The scale shortens them by itself.
- **A label that repeats the one before it stands once.** Days named by their month give one
  label for each month; `title` is what the card says.
- **A chart is one stop for Tab**, and the arrow keys read it. Inside a link it is only a picture.
- **A chart's title is its card's**, and `label` says the same to a screen reader.
- **On a page of cards a chart grows as high as its row**, and never gets lower than the height it
  asks for. Text and lists decide how high the row is.
- **What a press on a chart or a `HeatGrid` opens is marked**: `picked` on the grid, the title of
  the card it changed for the others.

### L2 — start pages

- **One grid, four columns by rows of one height.** `2x1` is two wide and one high. A large
  chart with small cards around it, or a main and a side column, are sizes and not other parts.
- **Two columns on a tablet. On a phone two halves**, for `1x1` only; everything else has the
  full width.
- **Cards keep their order**, on the screen as for Tab: none jumps back to fill a gap. A card
  beside or above a gap grows into it, if the app allows it that size; not while they are
  arranged, when each has the size it was given.
- **A card that moves is never scaled** (`dashboard/motion.ts`): its content is laid out anew on
  the way. The held one follows the pointer and its place is outlined. The others make room
  where it pauses, not wherever it passes, and one on its way keeps its speed when its place
  changes: a CSS transition would start again at every change.
- **A chart and a list ask for no height, a text does** (`card/fill.ts`). A chart takes what is
  left of its card and a list shows as many rows as fit; a text that needs more makes its row
  of cards higher, so nothing is cut. A part that should fill a card asks `fills()`.
- **`sizes` are those a card still reads well at**, the usual one first. Look at each of them.
- **The app has the cards, the user their arrangement.** `usual` is where they stand at first,
  `bind:arrangement` what the user made of it, `null` until then. What is stored survives a new
  version: unknown cards are dropped, new ones come last (`arrangementOf`).
- **A `key` is stored**, so it never changes, and no card gets the key of one that is gone.
- **Arranging is a mode**, opened by an action in the page's header, because the cards hold links
  and charts. Everything a pointer can do there has keys on the same handle.
- **A card waits and fails in its place.** `data` names the collections it shows, and that is all
  a page does about it: until all are here the card draws its content as bars (`sample` where the
  content cannot be drawn without them), and one that could not be loaded is told and tried again
  there. `failed` is the same for what comes from elsewhere. An error while it is drawn is caught.
- **No figure twice.** A small line and the chart beside it show different things, and a figure's
  parts go on its own card, not on another one that is half empty.
- **A figure has a card of its own only here.** Anywhere else several share one (`Figures`).

### L2 — states

- **A state replaces only what it is about.** One card failed: that card says so. One row
  failed: the row keeps its place and its title. A title names the thing, never its state.
- **What is on screen is never taken away to show loading.** `Skeleton` and `status:
'loading'` are for a page that has nothing yet.
- **A wait shows late and not briefly**: after 300 ms, then for at least 400
  (`createWaiting`). A spinner that flashes reads as a fault.
- **A skeleton is the real part**, given `sampleRows` or other stand-in values. Never a
  drawing of it, which would be wrong after the next change to the part.
- **An empty place says why.** Nothing yet, nothing matches and all done are three parts.
- **A failure says what the app knows.** The kit words the kinds in `KitError`; an unknown
  cause is left out and not guessed, and the raw message is under Show details.
- **A failed action is answered where it was started**, with a `Notice` that stays and the
  input still there. A toast is for what worked, and for work nobody is looking at.
- **Undo or ask, decided per action by the app.** Small and restorable: `offerUndo`. A loss:
  `ConfirmDialog`. Never both.
- **Age only past a limit the page sets**, since only it knows what old means for its data:
  `PageHeader`'s `age`, or `staleAfter` on a list that stands among others. There is no
  default, and an age that is always there is one nobody reads.
- **Offline is not a failure.** The strip says it once, what is loaded stays usable, and an
  action that needs the connection is off with `labels.needsConnection()` as its title.

`selected` lives on `Surface.Root`, not on three parts. Which pane a narrow
screen shows, which row the list highlights, and whether the toolbar steps aside
are one fact — passing it three times is three chances to disagree.

## Gotchas that cost real time

Each of these type-checks clean and fails at runtime, or fails silently:

- **Hidden text can make the page scroll twice.** `sr-only` is placed absolutely, so inside a
  scrolling area that is not its reference it counts towards the page. `styles.css` makes every
  `overflow-auto` element the reference; one scrolled by other means needs `relative`.
- **⚑ Never read a collection view inside an `$effect` without `untrack`.**
  `view.all` / `.status` / `.complete` lazily call `ensure()`, which writes the
  set — so the effect re-triggers itself through the write it caused, and the
  page freezes with `effect_update_depth_exceeded`. It looks like reading a
  property and it type-checks. Safe in templates, where the read is a render
  dependency; a landmine in effects. Pair `untrack()` with a **plain-variable**
  guard (`if (n === last) return`) so a re-run on an unchanged value does not
  re-plan — and never make that guard `$state`, or it becomes the same bug.
- **Runes need `.svelte.ts`.** `$state` in a plain `.ts` passes `svelte-check`
  and throws `rune_outside_svelte` when it runs. No static check catches it.
- **Tailwind must be told to scan this package — the kit ships that itself.**
  It arrives through `node_modules` (or a workspace symlink), which Tailwind
  v4's auto-detection skips, so kit-only classes silently vanish and layouts
  break in ways that look like bad flex rules. `@import '@veelume/ui/styles.css'`
  is the whole fix: `@source` resolves relative to the file containing it, so
  the directive ships FROM the kit and no app writes a relative path. The tell
  that it is missing: kit components HMR via `/@fs/` paths.
- **Icon props need the `IconOf` cast in markup.** `NavIcon`/`ActionIcon` are
  aliases of ONE union (`theme/types.ts` `Icon`) so both Svelte component eras
  work; a union is not constructable in a template. Do not cast to `never`.
- **Verify against the artefact that fails.** A production build and the dev
  server scan sources differently — checking the wrong one "disproved" a correct
  fix once.
- **⚑ A lazy read path must not write a PRE-EXISTING signal synchronously.**
  Derive-on-first-read runs inside the consumer's `$derived`, and Svelte only
  permits writing state _created during_ that evaluation — which is the sole
  reason a per-instance counter ever worked there. Any signal that outlives the
  evaluation (as it must, see collections above) turns the same write into
  `state_unsafe_mutation`. Do the work, defer the bump to a task.
- **`requestAnimationFrame` is for ALIGNMENT, never for progress.** A hidden
  document never fires it — and neither does a visible-but-not-compositing one,
  where `document.hidden` is still `false`. Anything that must make progress
  races a `setTimeout` alongside it.
- **A windowed list must not relayout on scroll.** Pads (`padding-top`) rewritten
  per window move relayout the whole list, and the browser's scrollbar-drag
  mapping recalibrates against it — the thumb visibly drifts from the mouse. Use
  a spacer whose height changes only with _measurements_ plus `translateY` rows,
  and `overflow-anchor: none` on the container.
- **A git-installed consumer must exclude the kit from Vite's dependency
  pre-bundler.** The kit ships source, and esbuild cannot parse `.svelte.ts`
  rune modules: `pnpm tauri dev` fails with `Unexpected token` on every
  `.svelte.js` re-export in `index.ts`, then `Unexpected end of JSON input`
  from esbuild. The demo never sees it because a workspace link is not
  pre-bundled. Consumer-side fix, in `vite.config`:
  `optimizeDeps: { exclude: ['@veelume/ui'] }` — then purge `.vite` and
  `.svelte-kit`. Prod builds are unaffected. (Starlume 2026-07, stibu 2026-09.)
  **Excluding a package also un-bundles its dependencies**: list the kit's own
  copies explicitly — `include: ['@veelume/ui > bits-ui', '@veelume/ui >
@floating-ui/dom', '@veelume/ui > @internationalized/date', '@veelume/ui >
clsx', '@veelume/ui > tailwind-merge']` — or bits-ui's styled components hit
  the virtual-CSS miss described under Conventions.
- **When a bisect reaches "identical code, different behaviour", stop bisecting
  code.** A partial Vite dependency pre-bundle (from a killed dev server) serves
  two Svelte runtime copies, which breaks every `getContext` lookup and mimics an
  app-level regression perfectly — a commit verified working still failed. The
  tell is kit labels falling back to English. Purge `.vite` and `.svelte-kit`,
  reinstall, re-test before believing anything.

## Vocabulary

- **Record** — an item as the backend returns it. **Row** — an item as the list renders it.
  Not necessarily 1:1.
- **Derivation** — the `records → rows` step. **Overlay** — a second dataset joined during
  derivation (personal state decorating shared reference data).
- **Leaf** — a row with no rows under it. **Bundle** — a row standing for several
  collapsed members.
- **Windowing** — rendering a slice of a fully-loaded list. **Fetch paging** — the server
  sending a slice. Not the same thing; see below.
- **Surface** — a concrete screen. **Shell** — a layout wrapper with no data opinion.
  **Part** — a named piece of a compound component.

## Deliberately not built

Adding any of these is a design decision, not an oversight:

- **User-visible pages.** The collection _does_ page the wire (accumulation, keyset), but the
  client never exposes pages: no page numbers, no next/prev, no "page 3 of 40". Below the
  envelope the set is held whole; above it the answer is to narrow the query, not to paginate
  through it. Partitioning is _scope_ — units the user already thinks in (year, channel,
  account), never pages they do not.
- **A shadcn-svelte dependency.** Copy-in has no version; a library cannot depend on it. Build
  on bits-ui directly. Token _names_ still follow the shadcn convention deliberately.
- **In-memory browse state.** See above — it forecloses back/forward.
- **A hand-rolled date picker.** bits-ui + `@internationalized/date` already handle locale,
  `hourCycle` and granularity.

## The demo's standard

**`apps/demo` may define DATA, never UI.** Descriptors, facets, sorts, groupings, compare
attributes, domain maps, the derive — those are what exercise the kit. Anything else is a bug
report about a missing part.

The mechanical test is `class="` in a route file: a class string there means the app is
styling something the kit should own. `/catalog` is the reference — **zero class attributes
and zero raw elements**, and getting it there is what produced `Surface.Tab`, `.Pane`,
`.PaneBody`, `.Panes`, and `RadioGroup`, plus the surface gutter and the
matrix's fill becoming defaults instead of things every caller passes.

A layout hint passed to a kit part (`class="p-3"`) is the softer version of the same smell:
if two surfaces pass the same one, it is a default the kit is refusing to have.

## Conventions

- Ships **source**, no build step, while workspace-linked. `exports` points at `src/index.ts`.
- Svelte 5 runes throughout. `.svelte.ts` for rune-bearing modules.
- Nothing enters `src/index.ts` until it has a consumer in `apps/demo` **and a gallery page
  showing its states**: long text, missing values, busy, disabled, failed. `just check` fails for
  a public component on no page (`apps/demo/src/lib/gallery/pages.ts`); its `owed` list holds
  the ones from before this rule and only ever shrinks.
- Logic has tests: `pnpm --filter @veelume/ui test`, plain `node --test`, part of `just check`.

### The lab, and candidates in apps

- **A part may come in from its first use**, through `@veelume/ui/lab`, instead of being built a
  second time in the next app. It needs a gallery page marked `lab` and may change in any
  version. It moves to the main entry once its page shows every state and the look is approved.
  In it now: `Links`, and `Slider` for a value found by trying it.
- **An app marks what belongs here** with `<!-- kit-candidate: why -->` in the component. Work on
  a new kit version starts by collecting those markers from every app. An app is never blocked
  by a check for them.

### No `<style>` blocks in kit components (2026-09-06)

Non-utility CSS — keyframes, a colour-mix tint — goes in `styles.css` under a
`vk-` prefixed global class, never in a component's `<style>`. Reason: a
git-installed consumer serves the kit from `node_modules`, Vite stamps those
ids with `?v=<hash>`, and vite-plugin-svelte 6 then cannot serve the virtual
`?svelte&type=style` module (registered under the stamped id, looked up by bare
filename). The consumer's dev server dies on the first styled component; the
workspace-linked demo never sees it. `styles.css` is imported by every consumer,
so CSS there is exactly as reliable as scoped CSS was meant to be.

### File layout (normalized 2026-08; hold the line)

- **Barrels.** A module with components has a barrel-only `index.ts`. A pure-L1
  module has NO barrel — its index IS the implementation (`context/`,
  `collection/`, `browse/`, `stored/`, `window/`); satellite files
  (`context/labels.ts`, `collection/types|http|wake.ts`, `theme/*`) are
  imported by their real path, by `src/index.ts` included. `collection/http.ts`
  and `wake.ts` are deliberate deep root exports — funnelling them through a
  1200-line rune module would recreate the impl-and-barrel hybrid we removed.
- **Namespace vs flat.** Compound part-sets export one namespace object
  (`Surface`, `Shell`, `Settings`, `Notify`); standalone components
  export flat. Shell's mixed shape (namespace + flat `AppShell`/`NavRail`/
  `BottomNav`) is deliberate — the flat ones are usable outside a shell.
- **`types.ts` is the module's MODEL**: types plus the pure functions and
  class-string constants that interpret them (`resolveStatus`, `splitBottomNav`,
  `isGroupHeader`, `sectionsOf` all qualify). Never runes, never DOM access,
  never component imports; cross-module imports only from `theme/` or type-only
  from L1. Pure runtime that is not model interpretation gets its own noun file
  (`form/number.ts` is the pattern).
- **L1 helper files are named for the noun they implement** (`expansion`,
  `workset`, `pipeline`, `recordForm`, `notifications`) — the `create*` verb
  belongs to the export, not the filename.
- **Per-module context helpers live in `context.ts`** (`context.svelte.ts` when
  rune-bearing — shell's derives from `breakpoints`, justified). The top-level
  `context/` module is _the kit context_; the name collision with the
  per-module files is known and accepted.
- **Sibling imports are always deep real paths** (`../actions/Button.svelte`,
  `../collection/types.js`), never module barrels — barrels exist solely to
  feed `src/index.ts`, and barrel-mediated sibling imports invite cycles.
- **Module-private components** (`actions/Spinner`, `shell/GearIcon`,
  `shell/MoreIcon`) live beside their consumers, unexported from the barrel —
  that is a home, not the absence of one.
- **`theme/` admission test**: needed by ≥2 modules AND importing from the
  natural owner would cross layers. No markup, no barrel. Nothing else enters.
- **`src/index.ts` style**: value exports and `export type` on separate
  statements in every block.
- **⚑ The three behaviour-bearing UI dependencies are pinned EXACTLY** — `bits-ui` (2.18.1),
  `@internationalized/date` (3.12.3), `@floating-ui/dom` (1.8.0) — **and `bits-ui` to the same
  version in every consumer.** A caret range on these is an unversioned _behaviour_ contract,
  not just an API one: bits-ui 2.18 silently stopped unmounting closed overlay content under a
  `^2.16` pin, which type-checked clean and left a dismissed modal (and, found by sweeping, a
  dismissed `⋮` menu) on screen swallowing clicks. Only the gallery would ever notice.
  - Each carries its own hazard beyond the version: **bits-ui** owns overlay presence, focus
    and context; **@internationalized/date** hands `CalendarDate` objects across the boundary,
    so a second copy breaks identity checks, not merely types; **@floating-ui/dom** decides
    where a panel lands, and a placement regression reads as a CSS bug.
  - So: bump deliberately, one at a time, and **re-walk the gallery specimens that exercise
    them** — dialog, picker, wizard's host, actions' overflow menu (bits); date & time (both
    bits and `@internationalized/date`); list-header's filter panel and Notify.Center
    (floating-ui, via `Popup`).
  - Keep a consumer's `bits-ui` pin identical to this one: two resolved copies split its
    contexts the way two Svelte runtimes split `getContext`. (A peer dependency owned by the
    consumer is the reach for if the fleet ever disagrees on a version.)
  - `clsx` / `tailwind-merge` stay on carets deliberately — pure string functions with no
    lifecycle, no DOM and no cross-boundary objects, so a minor bump cannot regress behaviour
    invisibly.
