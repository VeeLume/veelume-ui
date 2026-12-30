/**
 * @veelume/ui — public surface.
 *
 * Ships SOURCE, not a build: the consuming app's Vite/SvelteKit compiles it.
 * Deliberate for a workspace-linked package — no build step to keep in sync
 * while the kit and its harness are developed together.
 *
 * Layering (rules in ./CLAUDE.md, reasoning in the vault note
 * `Programmieren/Projects/veelume-ui.md`):
 *   L1  logic, no markup      — collections, browse state, context
 *   L2  compound components   — parts with snippet escape hatches
 *   L3  arrangements          — opinionated shells
 *
 * Next: the Catalog archetype (derive + overlay) in apps/demo.
 */

// ── L2: actions ────────────────────────────────────────────────────────────
// The three-tier system. The invariant is POSITION: the one forward action sits
// top-right on every surface, so a user never hunts for it.
// A destructive action says what guards it, a question or an undo, and every part
// that shows actions sees to it.
export { Actions, ActionMenu, Bar, Button, ContextMenu } from './actions/index.js';
export type { Action, ActionIcon, Guard, ButtonSize, ButtonVariant } from './actions/index.js';

// ── L1: keyboard ───────────────────────────────────────────────────────────
// The app declares its shortcuts once; actions carry them. The kit answers them,
// shows them beside the action and lists them in the settings.
export { bindShortcut, defineShortcuts, pageSearch } from './keys/index.js';
export type { Shortcut } from './keys/index.js';

// ── L2: explanations ───────────────────────────────────────────────────────
// A tooltip is an attribute (`data-tip`), so it needs no export. This is the card
// that says how a value came about.
export { Explain } from './tooltip/index.js';
export type { ExplainRow } from './tooltip/index.js';

// ── L2: page ───────────────────────────────────────────────────────────────
// The bar at the top of a page or an open record, and the tabs that switch its
// views. On a phone the same data becomes the title's list and the bottom bar.
export { Page, PageBody, PageHeader, ViewTabs } from './page/index.js';
export type { Choice, Scope as PageScope, ViewItem } from './page/index.js';

// ── L3: app shell ──────────────────────────────────────────────────────────
// Compound parts on the Surface contract: Root owns the frame decisions
// (rail vs bottom bar, labels, safe-area) in context, parts read them, and an
// app's divergence slots in as its own part reading `getShellContext()` —
// versioned like everything else, never copy-in. `AppShell` is the default
// arrangement; composing `Shell.BottomBar` (or not) IS the mobile strategy.
export {
	Shell,
	AppShell,
	NavRail,
	BottomNav,
	getShellContext,
	activeNav,
	activeNavPath
} from './shell/index.js';
export type {
	Found,
	NavGroup,
	NavIcon,
	NavItem,
	NavStrategy,
	WindowControls,
	ShellContext
} from './shell/index.js';

// ── L2/L3: settings scaffold ───────────────────────────────────────────────
// The stibu-shaped settings section: categories as data, each category a
// small routed page, and the kit owning the three-state responsive layout
// (list+page · list full-screen · page full-screen with back).
export { Settings, getSettingsContext } from './settings/index.js';
export type { SettingsCategory, SettingsContext } from './settings/index.js';

// ── L2: record form ────────────────────────────────────────────────────────
// What archetype E actually reuses — connect-neo's wording is "the same
// EDITOR", not the same surface. A solo record is this with nothing around it.
export {
	RecordForm,
	EditableRows,
	LeaveGuard,
	Field,
	TextInput,
	NumberInput,
	SearchField,
	DateInput,
	TimeInput,
	Checkbox,
	Switch,
	Segmented,
	Select,
	Combobox,
	RadioGroup,
	createRecordForm,
	joinForms,
	recordFormActions,
	sectionsOf
} from './form/index.js';
export {
	formatLocaleNumber,
	localeSeparators,
	matchesText,
	parseLocaleNumber
} from './form/index.js';
export type {
	Checks,
	FieldKind,
	FieldMark,
	FieldSpec,
	FormSection,
	LookupSpec,
	NewRow,
	RowLine,
	RecordFormActions,
	RecordFormIO,
	RecordFormState,
	ReferenceSpec,
	Saveable,
	Saves,
	SelectOption
} from './form/index.js';

// ── L1+L2: notifications ───────────────────────────────────────────────────
// One funnel, two surfaces: notify()/ingest() feed a single bounded session
// log; Toasts (transient, sticky-by-level) and Center (persistent, marks
// read on open) read it, Bell carries the unread count. Parts compose
// independently — the store is the contract, not the arrangement. Live
// background work is a second store on the same surfaces (Center's "Now",
// Bell's busy mark), fed by setActivities snapshots.
export {
	Notify,
	notifications,
	notify,
	ingest,
	dismiss,
	markAllRead,
	clearAll,
	isSticky,
	offerUndo,
	activities,
	setActivities,
	formatElapsed
} from './notify/index.js';
export type {
	NotifAction,
	NotifInput,
	NotifLevel,
	Notification,
	Activity,
	ActivityPhase
} from './notify/index.js';

// ── L2: compare ────────────────────────────────────────────────────────────
// The third view of a working set: a Split shows two entities interactively,
// this shows N aligned and read-only. Transposed (attributes down, entities
// across) because the other orientation returns to eye-alignment and would add
// nothing over two panes. Placement is the app's, like Wizard's host.
export { Compare } from './compare/index.js';
export type { CompareAttribute } from './compare/index.js';

// ── L2: wizard ─────────────────────────────────────────────────────────────
// The step frame, not an overlay — the Picker/PickerDialog split again, so a
// full-screen host and a dialog host cannot drift. Steps are a REACTIVE prop,
// which is the whole difference between the two donors: Hearth hardcoded its
// steps, Starlume splices in a module registry's, and a `$derived` array
// absorbs that with no registry concept in the kit.
export { Wizard, WizardDialog } from './wizard/index.js';
export type { WizardHeaderProps, WizardStep } from './wizard/index.js';

// ── L2: dialog ─────────────────────────────────────────────────────────────
// The modal overlay species (Popup is the anchored one): centred, inert
// background, focus trapped — bits-ui underneath, stibu's geometry on top.
// ConfirmDialog is the decision gate for the destructive tier.
export { Dialog, Sheet, ConfirmDialog } from './dialog/index.js';

// ── L2: picker ─────────────────────────────────────────────────────────────
// Pick one/many from a collection — stibu's five derivations, on the four
// named axes. Picker is the inline half; PickerDialog wraps it in the modal.
export { Picker, PickerDialog } from './picker/index.js';

// ── L1: stored value ───────────────────────────────────────────────────────
// A reactive value backed by localStorage with a validating loader — the
// per-device preference pattern (Hearth prefs, the demo's appearance store).
export { storedValue } from './stored/index.svelte.js';
export type { StoredValue } from './stored/index.svelte.js';

// ── L1: accessibility ──────────────────────────────────────────────────────
// What a person needs from every app: contrast, status colours, text size, less
// motion, and messages that wait. It applies itself; `Settings.Accessibility` is
// where it is chosen.
export { access } from './access/index.svelte.js';

// ── L2: files ──────────────────────────────────────────────────────────────
// Dropped or picked, checked, and refused with a reason. How far they are on
// their way is the app's to show, with a `Progress` each.
export { FileDrop } from './files/index.js';

// ── L2: loading ────────────────────────────────────────────────────────────
// The labelled spinner for boot screens and pane-sized placeholders, and the
// bar for work whose completion is reportable — `value` absent is the
// indeterminate state, not a mode. A list that is loading uses Surface.List's
// own states instead.
export { Loading, Progress, Placeholder } from './loading/index.js';

// ── L2: states around data ─────────────────────────────────────────────────
// One part per state, so "nothing yet", "nothing matches" and "failed" never
// look alike. A state replaces only the part it is about, and what is on screen
// is never taken away to show loading.
export {
	Skeleton,
	NothingYet,
	NothingMatches,
	AllDone,
	NeedsPermission,
	Failed,
	FailedPart,
	Notice,
	Strip,
	OfflineStrip,
	Age,
	connection,
	createWaiting,
	sampleRows
} from './state/index.js';
export type { Failure, NoticeTone } from './state/index.js';

// ── L2: popup ──────────────────────────────────────────────────────────────
// The anchored-panel base: outside click, Escape, focus return, position
// classes that REPLACE the default. FilterButton and Notify.Center ride it;
// collision-aware placement is the planned upgrade inside it.
export { Popup } from './popup/index.js';

// ── L2: status badge ───────────────────────────────────────────────────────
// One pill + a per-domain status→(label, tone) map — four stibu components
// were this exact split with the map inlined. `Row.badge` accepts the
// resolved form so windowed lists render it without a component per row.
export { StatusBadge, resolveStatus } from './badge/index.js';
export type { StatusMap, StatusStyle, StatusTone, Tone } from './badge/index.js';

// ── L2: tags and chips ─────────────────────────────────────────────────────
// A shape per job, beside the status pill: a Tag is a plain word about the
// thing, a Chip is something to press or take away.
export { Tag, Chip, Chips } from './badge/index.js';
export type { ChipItem } from './badge/index.js';

// ── L2: cards ──────────────────────────────────────────────────────────────
// One look for every group on a page, one card that may stand out, and the
// few rows that stand inside one. `Facts` is what a record says about itself.
export { Card, LeadCard, FigureCard, Section, ShortList, Facts } from './card/index.js';
export type { Fact } from './card/index.js';

// ── L2: dashboard ──────────────────────────────────────────────────────────
// A start page: cards that span the columns and rows of one grid, and that the user
// can move, resize and take off. The app has the cards and stores the arrangement.
export { Dashboard, isArrangement } from './dashboard/index.js';
export type { CardData, CardSize, DashboardCard, PlacedCard } from './dashboard/index.js';

// ── L2: figures and bars ───────────────────────────────────────────────────
// Numbers that stand out by their size, and small bars beside them. Work that
// is running is `Progress`; these show how things are.
export {
	Figure,
	Figures,
	ShareBar,
	ShareBars,
	FigureSwitch,
	StackedBar,
	RangeBar,
	RangeAxis,
	RangeBars,
	StepProgress
} from './measure/index.js';
export type { BarPart, ProgressStep, RangeRow, Scale, ShareRow } from './measure/index.js';

// ── L2: charts ─────────────────────────────────────────────────────────────
// How something went, and how it compares. The first series is the thing and
// wears the accent, the others are what it is compared with.
export {
	BarChart,
	LineChart,
	Sparkline,
	Distribution,
	HeatGrid,
	bucketsOf
} from './chart/index.js';
export type { ChartBucket, ChartPoint, ChartSeries } from './chart/index.js';

// ── L2: surface parts ──────────────────────────────────────────────────────
export {
	Surface,
	createExpansion,
	createSurface,
	createWorkset,
	getSurfaceContext,
	isGroupHeader
} from './surface/index.js';
export type { Expansion, ExpansionMode, Workset, WorksetTab } from './surface/index.js';
// One column, described once, for aligned rows and for a table.
export type { Column, ColumnKind } from './table/types.js';
export type {
	FacetDef,
	FacetOption,
	GroupDef,
	GroupHeader,
	ListEntry,
	ListForm,
	Row,
	SortDef,
	SurfaceBrowse,
	SurfaceDescriptor,
	SurfaceState
} from './surface/index.js';

// ── L1: theme ──────────────────────────────────────────────────────────────
// The kit's shared vocabulary: window-size classes (Material's set). The icon
// and tone types live beside it in `theme/types.ts` and reach this API through
// their owning modules' aliases (`ActionIcon`, `NavIcon`, `StatusTone`).
export { breakpoints } from './theme/breakpoints.svelte.js';
// The colour generator, for a page that shows or picks a theme. An app's own
// colours come from the `veelume-theme` command instead, once.
export { contrast, roles, themeCss, themeTokens } from './theme/palette.js';
export type { Hue, Roles, Scheme, Seed, Seen, Ships } from './theme/palette.js';

// ── L1: icons ──────────────────────────────────────────────────────────────
// Named by meaning; every `icon` prop takes such a name or a component.
export { Icon, iconMeanings } from './icon/index.js';
export type { IconName, IconWeight } from './icon/index.js';

// ── L1: window ─────────────────────────────────────────────────────────────
// Render O(viewport), whatever the list holds. Supersedes the reveal: the
// reveal throttled how fast rows ENTERED the DOM, but once entered they all
// paid the update tax on every publish — measured at ~1 ms per rendered row
// per fill during an order switch. Neutral below its threshold.
export { createWindow } from './window/index.svelte.js';
export type { ListWindow, WindowOptions } from './window/index.svelte.js';

// ── L1: scrolling ──────────────────────────────────────────────────────────
// Smoothly or at once, the same way everywhere. `scrollToElement` for something
// one has; `createScroller` for a box: every part that scrolls takes one as
// `scroll`, and `{@attach scroll.connect}` makes one of any other box.
export { createScroller, scrollToElement } from './scroll/index.js';
export type { ScrollHow, Scroller } from './scroll/index.js';

// ── L1: browse state ───────────────────────────────────────────────────────
export { createBrowseState } from './browse/index.js';
export type {
	BrowseField,
	BrowseSpec,
	BrowseState,
	BrowseValues,
	HistoryMode
} from './browse/index.js';

// ── L1: collections ────────────────────────────────────────────────────────
export { createCollection } from './collection/index.svelte.js';
// The HTTP + SSE transport, beside Tauri IPC. The kit owns the reconnect
// discipline and status→KitError mapping; the app owns URL building, because
// that is what differs between Axum, Litestar and TrailBase.
export { createHttpIO, sseInvalidation, classifyHttpError } from './collection/http.js';
export type { HttpCall, HttpIOOptions, HttpRoutes, SseOptions } from './collection/http.js';
// Wake catch-up, beside SSE reconnect: a suspended webview is the same lossy
// channel in time instead of space, so waking carries the same obligation.
export { wakeInvalidation } from './collection/wake.js';
export type { WakeOptions } from './collection/wake.js';
export type { Collection } from './collection/index.svelte.js';
// The type spine, from its real path — `index.svelte.ts` is implementation,
// not a barrel. `SetQuery`/`FetchRequest`/`FetchPage` are public so an app can
// tune a query's cap and write a typed custom `CollectionIO`.
export type {
	CollectionIO,
	CollectionOptions,
	ChangeInfo,
	Entry,
	FetchPage,
	FetchRequest,
	KitError,
	ScopedView,
	SetQuery,
	Status,
	Unsubscribe,
	WriteIO,
	WriteSemantics
} from './collection/types.js';

// ── L1: context ────────────────────────────────────────────────────────────
export {
	createKitContext,
	setKitContext,
	getKitContext,
	englishLabels,
	germanLabels
} from './context/index.js';
export type { KitContext, KitContextInput, LabelBag } from './context/index.js';
// Values by kind (`kit.format.money`, `.age`, …), reached through the context.
export type { DateKind, DateValue, Format } from './format/index.js';
