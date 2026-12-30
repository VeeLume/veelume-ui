/** Finding pages, records and actions by one search. Pure, tested. */
import { fold, holds } from '../form/options.js';
import type { Icon } from '../theme/types.js';

export type Found = {
	/** Unique among all that is found. */
	key: string;
	label: string;
	/** A second word about it, which can be searched too: the borrower, the section. */
	detail?: string;
	icon?: Icon;
	/** What it is, the heading it stands under: "Loans". */
	kind: string;
	/** Use one or the other: `href` opens it, `onpick` does something. */
	href?: string;
	onpick?: () => void;
	/** Its shortcut. */
	keys?: string;
};

export type FoundGroup = { kind: string; items: Found[] };

/** The lower the better. Null when it is not meant. */
function distance(item: Found, query: string): number | null {
	const label = fold(item.label);
	if (label === query) return 0;
	if (label.startsWith(query)) return 1;
	if (label.split(/[^\p{L}\p{N}]+/u).some((word) => word.startsWith(query))) return 2;
	if (label.includes(query)) return 3;
	return holds(`${item.label} ${item.detail ?? ''} ${item.kind}`, query) ? 4 : null;
}

/**
 * What a search shows, by kind. The kind with the best hit comes first, so what
 * was meant is on top whatever it is. `found` was searched by the app, which may
 * know better why it fits: nothing of it is left out for not matching, and those of
 * a kind stay in the app's order.
 */
export function ranked(
	held: readonly Found[],
	found: readonly Found[],
	query: string,
	perKind = 8
): FoundGroup[] {
	const q = fold(query.trim());
	const nearest = new Map<string, number>();
	for (const item of found) {
		const at = q ? (distance(item, q) ?? 5) : 0;
		nearest.set(item.kind, Math.min(at, nearest.get(item.kind) ?? at));
	}
	const rated = [
		...held.map((item) => ({ item, at: q ? distance(item, q) : 0 })),
		...found.map((item) => ({ item, at: nearest.get(item.kind)! }))
	].filter((r): r is { item: Found; at: number } => r.at !== null);
	rated.sort((a, b) => a.at - b.at);

	const groups = new Map<string, Found[]>();
	for (const { item } of rated) {
		const group = groups.get(item.kind);
		if (!group) groups.set(item.kind, [item]);
		else if (group.length < perKind) group.push(item);
	}
	return [...groups].map(([kind, items]) => ({ kind, items }));
}
