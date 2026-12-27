/**
 * Views: other ways to look at the same page or record. A section's sub pages
 * are not views, they belong in the navigation (`NavItem.pages`).
 */

import type { Icon } from '../theme/types.js';

export type ViewItem = {
	/** Stable, and what `view` and `onview` speak of. */
	value: string;
	label: string;
	/** Needed on a record: on a phone its views stand in the bottom bar. */
	icon?: Icon;
	/** How much is in it. */
	count?: number | null;
	/** Makes it a link, so the view has an address. All of them or none. */
	href?: string;
	disabled?: boolean;
	/** Why it is disabled, as a tooltip. */
	reason?: string;
};

/** One line of a list that switches to something else. */
export type Choice = {
	key: string;
	label: string;
	detail?: string;
	icon?: Icon;
	count?: number | null;
	/** Something new in it: a bubble instead of the quiet number. */
	badge?: number | null;
	current?: boolean;
	disabled?: boolean;
	/** Use one or the other: `href` is a link, `onpick` a button. */
	href?: string;
	onpick?: () => void;
};

/**
 * What the whole page is about: the year, the account. Its values are data and
 * grow with time, so they are picked from a list and are neither tabs nor filters.
 */
export type Scope = {
	/** What is being chosen, "Year". Names the button and its menu. */
	label: string;
	/** One of them `current`. With one alone it is only named. */
	choices: readonly Choice[];
};

/**
 * Which view is showing: the one the page names, else the one whose link is the
 * longest match for the address, else the first.
 */
export function currentView(
	views: readonly ViewItem[],
	view: string | undefined,
	pathname: string
): string | undefined {
	if (view !== undefined) return view;
	let best: ViewItem | undefined;
	for (const v of views) {
		const path = v.href?.split(/[?#]/)[0];
		if (!path || !(pathname === path || pathname.startsWith(path + '/'))) continue;
		if (!best || path.length > best.href!.split(/[?#]/)[0].length) best = v;
	}
	return (best ?? views[0])?.value;
}

/**
 * What a phone's bar can hold: all of them up to `slots`, else one fewer and the
 * rest behind More.
 */
export function splitViews(
	views: readonly ViewItem[],
	slots = 5
): { bar: readonly ViewItem[]; more: readonly ViewItem[] } {
	if (views.length <= slots) return { bar: views, more: [] };
	return { bar: views.slice(0, slots - 1), more: views.slice(slots - 1) };
}
