import type { Tone } from '../theme/types.js';
import type { ExplainRow } from '../tooltip/Explain.svelte';

/**
 * How much of a short list is shown. Hiding a single row would put a button in
 * the place that row would have taken, so one too many is simply shown.
 */
export function cut<T>(rows: readonly T[], limit: number): readonly T[] {
	return rows.length > limit + 1 ? rows.slice(0, limit) : rows;
}

/**
 * How many rows stand in a height, with the line that leads to the rest. At least one:
 * a list that shows none says nothing.
 */
export function fitting(height: number, row: number, last: number, count: number, total = count) {
	if (!row) return count;
	const whole = Math.floor((height + 1) / row);
	if (count >= total && count <= whole) return count;
	return Math.min(count, Math.max(1, Math.floor((height + 1 - last) / row)));
}

/** One line of `Facts`. Without a value it says that it is not set. */
export type Fact = {
	label: string;
	value?: string | null;
	/** How the value came about, line by line, on pointing at it. */
	explain?: readonly ExplainRow[];
	/** Leads to the record it names. */
	href?: string;
	/** A status, in place of the value. */
	badge?: { label: string; tone: Tone };
	/** What is read letter by letter: an id, a build number. */
	mono?: boolean;
};
