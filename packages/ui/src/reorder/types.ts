/** Moving a row of a list to another place: the arithmetic, without a page. */

import type { Action } from '../actions/types.js';

/** What the handle of a row listens to. */
export type RowHandle = {
	/** What its menu offers, for those who cannot drag. */
	places: () => Action[];
	onpointerdown: (e: PointerEvent) => void;
	onkeydown: (e: KeyboardEvent) => void;
	onblur: () => void;
};

/** The list with the item at `from` standing at `to`. */
export function moved<T>(list: readonly T[], from: number, to: number): T[] {
	const next = list.slice();
	const [item] = next.splice(from, 1);
	if (item === undefined) return next;
	next.splice(to, 0, item);
	return next;
}

/**
 * Where a row dragged by `by` pixels would land. It passes a neighbour once its
 * leading edge is beyond that neighbour's middle, so rows of unequal height
 * never flip back and forth under a resting pointer.
 */
export function placeOf(heights: readonly number[], from: number, by: number): number {
	let top = 0;
	const tops = heights.map((h) => (top += h) - h);
	const start = (tops[from] ?? 0) + by;
	const end = start + (heights[from] ?? 0);
	return heights.filter((h, i) => {
		if (i === from) return false;
		return tops[i]! + h / 2 < (i < from ? start : end);
	}).length;
}

/** How far the row at `i` makes room while the one from `from` hovers over `to`. */
export function roomFor(i: number, from: number, to: number, height: number): number {
	if (i > from && i <= to) return -height;
	if (i < from && i >= to) return height;
	return 0;
}

/** The rows in the order of `keys`. A row that is not in it keeps to the end. */
export function inOrder<T>(rows: readonly T[], keys: readonly string[], key: (row: T) => string) {
	const at = new Map(keys.map((k, i) => [k, i]));
	return rows.toSorted((a, b) => (at.get(key(a)) ?? Infinity) - (at.get(key(b)) ?? Infinity) || 0);
}
