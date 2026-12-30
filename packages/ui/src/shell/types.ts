/**
 * Navigation model for the app shell.
 *
 * Data, not components: the app declares where it can go, and the shell decides
 * how that renders at each width. Adding a destination is one entry, never a
 * layout edit — which is the property both stibu and Starlume arrived at
 * independently.
 */

import type { Attachment } from 'svelte/attachments';
import type { Icon, IconOf } from '../theme/types.js';

/** The shared icon union (`theme/types.ts`), under this module's name. */
export type NavIcon = Icon;

export type { IconOf };

export type NavItem = {
	label: string;
	path: string;
	icon?: NavIcon;
	/**
	 * Paths this item claims for its active state beyond its own — the HUB
	 * mechanism. stibu's `Finanzen` slot stands for three destinations and
	 * must light up on all of them; the computed More slot owns everything it
	 * collected. Matching is exact-or-child per path.
	 */
	owns?: string[];
	/**
	 * Lit on its own path alone, not on what is below it. For the start page of
	 * an app that lives under a path (`/app`), where every address is below it.
	 */
	exact?: boolean;
	/**
	 * A live count bubble on the item — a FUNCTION, so reading it in a
	 * template tracks whatever store it derives from (the label-bag rule).
	 * Falsy renders nothing; counts above 99 render as 99+. The bar-width
	 * case: the rail's bell is gone, so the More slot carries the unread
	 * count into view.
	 */
	badge?: () => number | null | undefined;
	/** How much there is, not that something happened: a quiet number at the end
	 *  of the row, or at the icon where the sidebar is folded. A function for the
	 *  same reason as `badge`. */
	count?: () => number | null | undefined;
	/**
	 * The section's sub pages, one level. The sidebar lists them under the
	 * section while the user is in it, a folded sidebar shows them beside its icon, and
	 * on a phone the page's title opens them. Give the section the `path` of the page it
	 * should open, usually the first.
	 */
	pages?: NavItem[];
};

/** What the window's buttons in `Shell.WindowBar` do. The app has them from its shell
 *  (Tauri, Electron): the kit draws and does not know how a window is asked. */
export type WindowControls = {
	/** Reactive, for the button that then restores. */
	readonly maximized: boolean;
	minimize(): void;
	toggleMaximize(): void;
	close(): void;
	/**
	 * On the maximize button. Windows 11 opens its layout menu only over a button it knows,
	 * so an app that wants it lays a native one over this one, and says with
	 * `maximizeLit` that the pointer is on it, which the page then no longer sees.
	 */
	readonly maximizeButton?: Attachment<HTMLElement>;
	readonly maximizeLit?: boolean;
};

export type NavGroup = {
	/** Section heading, shown only when the rail is wide enough for labels. */
	label?: string;
	items: NavItem[];
};

/**
 * How narrow screens navigate — **the one deliberate variation point** in the
 * shell.
 *
 * stibu's bottom bar works for stibu and fits Hearth and Starlume badly, both
 * of which are rail-only. So this is a choice the app makes, not a default the
 * kit imposes.
 */
export type NavStrategy = 'bottom' | 'rail-only';

/**
 * The rail row: one class string shared by `NavRail`'s items and the footer
 * components, so their geometry cannot disagree — the same lesson `<Bar>`
 * enforces for the three chrome bars (three copies once drifted by 13px).
 */
export const railRowClass =
	'flex shrink-0 items-center gap-2 rounded-sm px-2 text-sm font-medium transition-colors';

/**
 * The bottom bar's default arrangement: the hero (start) item dead centre, and
 * whatever does not fit behind a More slot at the outer right.
 *
 * - `hero`: path of the item to centre. Defaults to the FIRST item (the start
 *   destination). `false` keeps plain declaration order.
 * - `slots`: total bar width in items, default 5 (at most five are
 *   thumb-reachable). The More slot is one of them.
 * - `extra`: what is only ever behind More, such as settings. With any, there
 *   is a More slot even when every section fits.
 * - `collects`: More is there in any case, for something that is no section.
 */
export function splitBottomNav(
	items: readonly NavItem[],
	opts: {
		hero?: string | false;
		slots?: number;
		extra?: readonly NavItem[];
		collects?: boolean;
	} = {}
): { bar: NavItem[]; more: NavItem[] } {
	const slots = opts.slots ?? 5;
	const extra = opts.extra ?? [];
	const heroPath = opts.hero === undefined ? items[0]?.path : opts.hero;

	const collects = !!opts.collects || extra.length > 0 || items.length > slots;
	const budget = collects ? slots - 1 : slots;

	const hero = heroPath === false ? undefined : items.find((i) => i.path === heroPath);
	const others = items.filter((i) => i !== hero);
	const fit = hero ? budget - 1 : budget;

	const bar = others.slice(0, fit);
	if (hero) {
		// Centre among the FINAL slot count, More included. Floor puts the
		// hero left of the centre when the count is even.
		const finalLen = bar.length + 1 + (collects ? 1 : 0);
		bar.splice(Math.min(Math.floor((finalLen - 1) / 2), bar.length), 0, hero);
	}
	return { bar, more: [...others.slice(fit), ...extra] };
}

/** Every path an item answers for: its own, those it owns, its sub pages'. */
export function navPaths(item: NavItem): string[] {
	return [item.path, ...(item.owns ?? []), ...(item.pages ?? []).flatMap(navPaths)];
}

/** Exact or below it: `/items/42` belongs to `/items`, `/items-old` does not. */
export function isWithin(pathname: string, path: string): boolean {
	return pathname === path || pathname.startsWith(path + '/');
}

/** Whether the item answers for where the user is. */
export function isLit(pathname: string, item: NavItem): boolean {
	return item.exact
		? pathname === item.path
		: navPaths(item).some((path) => isWithin(pathname, path));
}

/**
 * Where the user is: the section, and the sub page of it if there is one. The
 * longest matching path wins, and where a section opens on its first page the
 * two share a path, so the page wins.
 */
export function activeNav(
	pathname: string,
	items: readonly NavItem[]
): { section: NavItem | null; page: NavItem | null } {
	let best: { section: NavItem | null; page: NavItem | null } = { section: null, page: null };
	let length = -1;
	const offer = (section: NavItem, page: NavItem | null) => {
		const item = page ?? section;
		for (const path of [item.path, ...(item.owns ?? [])]) {
			if (path.length < length || (path.length === length && !page)) continue;
			if (item.exact ? pathname !== path : !isWithin(pathname, path)) continue;
			best = { section, page };
			length = path.length;
		}
	};
	for (const section of items) {
		offer(section, null);
		for (const page of section.pages ?? []) offer(section, page);
	}
	return best;
}

/**
 * Longest-prefix match, so `/items/42` still lights up `/items` and a nested
 * route wins over its parent.
 */
export function activeNavPath(pathname: string, paths: string[]): string | null {
	let best: string | null = null;
	for (const p of paths) {
		if (isWithin(pathname, p)) {
			if (!best || p.length > best.length) best = p;
		}
	}
	return best;
}
