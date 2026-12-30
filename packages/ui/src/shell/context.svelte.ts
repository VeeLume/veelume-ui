/**
 * Shell context — how the frame's decisions reach the parts, and how a custom
 * part slots in without re-deriving them.
 *
 * The must-not-drift knowledge lives here: which widths show the rail, when
 * the bottom bar takes over, when the rail earns its labels. A part — kit or
 * app — reads the answers instead of the raw width, so an app that replaces
 * `Shell.Rail` with its own rail stays in sync with the frame for free.
 *
 * There is no `strategy` flag. `Shell.BottomBar` registers itself on mount,
 * and the rail shows at every width exactly when no bottom bar is composed —
 * rail-only is the OMISSION of a part, not a mode someone has to keep
 * consistent with what is actually rendered.
 */

import { getContext, setContext, untrack } from 'svelte';
import { breakpoints } from '../theme/breakpoints.svelte.js';
import { storedValue } from '../stored/index.svelte.js';
import { activeNav, type NavGroup, type NavItem } from './types.js';
import type { ViewItem } from '../page/types.js';

/** The open record's views, as its header offers them to the bottom bar. */
export type RecordViews = {
	readonly views: readonly ViewItem[];
	readonly view: string | undefined;
	pick(value: string): void;
};

export type ShellContext = {
	/** The app's nav tree, as given to `Shell.Root`. */
	readonly groups: NavGroup[];
	/** Route override from Root; parts fall back to the current route. */
	readonly activePath: string | undefined;
	/** The section the user is in, and its sub page if there is one. */
	readonly current: { section: NavItem | null; page: NavItem | null };
	/** Whether a `Shell.BottomBar` is composed anywhere under this Root. */
	readonly hasBottomBar: boolean;
	/** Rail visibility: always, unless a bottom bar exists to take the narrow widths. */
	readonly showRail: boolean;
	/** Bottom bar visibility: composed AND the width is compact/medium. */
	readonly showBottom: boolean;
	/** Whether the app draws its own title bar (`Shell.Root`'s `bar`). It then has the
	 *  app's name, the search and the fold button, and the rail leaves them out. */
	readonly hasWindowBar: boolean;
	/** Whether the rail shows names beside its icons: by the window's width,
	 *  until the user says otherwise. */
	readonly showLabels: boolean;
	/** Whether the user may fold the names away or bring them back. */
	readonly canFold: boolean;
	/** Folds or unfolds, and remembers it for windows about this wide. */
	toggleLabels(): void;
	/** A record's header is mounted. Where list and record take turns, the page's
	 *  own header leaves the screen to it. */
	readonly hasRecord: boolean;
	/** The views that stand in the bottom bar in place of the sections. */
	readonly barViews: RecordViews | null;
	/** Where the settings are. Null for an app that has none. */
	readonly settings: string | null;
	/** Opens the palette, once a `Shell.Palette` is composed. */
	readonly search: (() => void) | null;
	/** Called by `Shell.Palette` on mount. Returns the unregister. */
	registerPalette(open: () => void): () => void;
	/** Called by a record's `PageHeader`. Returns the unregister. */
	registerRecord(record: RecordViews): () => void;
	/** Called by `Shell.BottomBar` on mount. Returns the unregister. */
	registerBottomBar(): () => void;
};

const SHELL = Symbol('veelume-ui:shell');

export function createShellContext(input: {
	groups: () => NavGroup[];
	activePath: () => string | undefined;
	/** The route, read only when `activePath` gives none. */
	route: () => string;
	settings: () => string | null;
	windowBar: () => boolean;
	/** Where the user's folding is kept, per device. */
	foldKey: string;
}): ShellContext {
	// A count, not a boolean: mount order between Rail and BottomBar is not
	// guaranteed, and a re-render must not lose the registration.
	let bottomBars = $state(0);
	let palettes = $state.raw<readonly (() => void)[]>([]);
	let records = $state.raw<readonly RecordViews[]>([]);

	// Two answers, because they are two questions: someone who folds the names
	// away on a wide screen has not asked for them on a small one.
	const labels = storedValue(
		input.foldKey,
		{ wide: true, narrow: false },
		(v): v is { wide: boolean; narrow: boolean } =>
			typeof v === 'object' &&
			v !== null &&
			typeof (v as { wide?: unknown }).wide === 'boolean' &&
			typeof (v as { narrow?: unknown }).narrow === 'boolean'
	);
	const width = () => (breakpoints.showLabels ? 'wide' : 'narrow');

	const current = $derived(
		activeNav(
			input.activePath() ?? input.route(),
			input.groups().flatMap((g) => g.items)
		)
	);

	return {
		get groups() {
			return input.groups();
		},
		get activePath() {
			return input.activePath();
		},
		get current() {
			return current;
		},
		get hasBottomBar() {
			return bottomBars > 0;
		},
		get showRail() {
			return bottomBars === 0 || breakpoints.showRail;
		},
		get showBottom() {
			return bottomBars > 0 && breakpoints.showBottomNav;
		},
		get hasWindowBar() {
			return input.windowBar();
		},
		get showLabels() {
			return breakpoints.isDesktop && labels.value[width()];
		},
		get canFold() {
			return breakpoints.isDesktop;
		},
		toggleLabels() {
			labels.value = { ...labels.value, [width()]: !labels.value[width()] };
		},
		get settings() {
			return input.settings();
		},
		get search() {
			return palettes.at(-1) ?? null;
		},
		registerPalette(open) {
			palettes = [...untrack(() => palettes), open];
			return () => {
				palettes = untrack(() => palettes).filter((p) => p !== open);
			};
		},
		get hasRecord() {
			return records.length > 0;
		},
		get barViews() {
			if (!breakpoints.showBottomNav || bottomBars === 0) return null;
			return records.findLast((r) => r.views.length > 1) ?? null;
		},
		registerRecord(record) {
			records = [...untrack(() => records), record];
			return () => {
				records = untrack(() => records).filter((r) => r !== record);
			};
		},
		registerBottomBar() {
			bottomBars++;
			return () => {
				bottomBars--;
			};
		}
	};
}

export function setShellContext(ctx: ShellContext): void {
	setContext(SHELL, ctx);
}

/**
 * Non-throwing read, for parts that also work standalone — the gallery, or a
 * bare `NavRail` outside any `Shell.Root`. Prefer {@link getShellContext} in
 * parts that are meaningless without a frame.
 */
export function peekShellContext(): ShellContext | undefined {
	return getContext<ShellContext | undefined>(SHELL);
}

export function getShellContext(): ShellContext {
	const ctx = getContext<ShellContext | undefined>(SHELL);
	if (!ctx) {
		throw new Error(
			'veelume-ui: a Shell part was used outside <Shell.Root>. Parts read the frame state from Root via context.'
		);
	}
	return ctx;
}
