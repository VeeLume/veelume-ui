/**
 * One column, described once: aligned rows, a table and the choice of columns all
 * draw from it. Pure, tested.
 */
import type { Snippet } from 'svelte';
import type { LabelBag } from '../context/labels.js';
import { writeFigure } from '../format/figure.js';
import type { Format } from '../format/index.js';
import type { StatusTone, Tone } from '../theme/types.js';

/** How a value is written. Without one, a number is a number and the rest is text. */
export type ColumnKind =
	'text' | 'number' | 'money' | 'percent' | 'change' | 'date' | 'age' | 'duration';

export type Column<R> = {
	id: string;
	label: string;
	/** What is sorted and added up. A date is its ISO text, money a whole amount. */
	value: (row: R) => unknown;
	kind?: ColumnKind;
	/** Decimal places, where the kind's own do not fit. */
	digits?: number;
	/** Behind every number: "kg". */
	unit?: string;
	/** Other words than the kind would give. The foot is written by the kind. */
	text?: (row: R) => string | undefined;
	/** A small second line under the value. */
	detail?: (row: R) => string | undefined;
	/** The value as a status. */
	badge?: (row: R) => { label: string; tone: Tone } | null | undefined;
	/** A bar beside the value, from 0 to 1. */
	bar?: (row: R) => number | undefined;
	/** Colours the value, and its bar. */
	tone?: (row: R) => StatusTone | undefined;
	/** Leads somewhere else than the row does. */
	href?: (row: R) => string | undefined;
	/** Something to press or to draw, where a value is not enough. */
	cell?: Snippet<[R]>;
	/** What the column means, on its heading. */
	hint?: string;
	/** A second line under the heading: what stands behind an average. */
	note?: string;
	/** In characters. Without it the longest value decides. */
	width?: number;
	/** At the foot, and beside a group's heading. */
	total?: 'sum' | ((rows: readonly R[]) => unknown);
	/**
	 * The value can be typed over where it stands: text, or a number of its kind.
	 * It reads as text until it is entered, and is stored when it is left.
	 */
	edit?: (row: R, value: string | number | null) => Promise<unknown> | void;
	/** `false` for what has no order, such as a button. */
	sort?: false;
	/** Under which heading the choice of columns lists it. */
	group?: string;
	/** Not shown until somebody chooses it. */
	off?: boolean;
};

export type SortKey = { id: string; down: boolean };

/** Where a table has no value. A word would fill a column in which most rows have
 *  none, and drown the few that have. Anywhere but in a table it is a word. */
export const NO_VALUE = '—';

/** What a cell is drawn from. */
export type CellText = { text: string; missing: boolean };

// ── writing ────────────────────────────────────────────────────────────────

const RIGHT: ReadonlySet<ColumnKind> = new Set([
	'number',
	'money',
	'percent',
	'change',
	'duration'
]);

const isMissing = (v: unknown) => v === null || v === undefined || v === '' || Number.isNaN(v);

/** Figures stand under each other by their ends. */
export function isRight<R>(column: Column<R>, rows: readonly R[]): boolean {
	if (column.kind) return RIGHT.has(column.kind);
	if (column.badge || column.cell) return false;
	// Its own words may be anything. What is added up is a figure all the same.
	if (column.text && !column.total) return false;
	const first = rows.find((r) => !isMissing(column.value(r)));
	return first !== undefined && typeof column.value(first) === 'number';
}

export function write<R>(column: Column<R>, value: unknown, format: Format, labels: LabelBag) {
	if (isMissing(value)) return { text: NO_VALUE, missing: true };
	return { text: written(column, value, format, labels), missing: false };
}

function written<R>(column: Column<R>, value: unknown, format: Format, labels: LabelBag): string {
	const { kind } = column;
	if (typeof value === 'boolean') return value ? labels.yes() : labels.no();
	if (kind === 'date') return format.date(value as string, 'full');
	if (kind === 'age') return format.age(value as string);
	if (typeof value !== 'number' || kind === 'text') return String(value);
	return writeFigure(value, { kind, digits: column.digits, unit: column.unit }, format);
}

export function cellOf<R>(column: Column<R>, row: R, format: Format, labels: LabelBag): CellText {
	if (!column.text) return write(column, column.value(row), format, labels);
	const text = column.text(row);
	return text ? { text, missing: false } : { text: NO_VALUE, missing: true };
}

/** What the rows come to, or undefined where the column does not add up. */
export function totalOf<R>(column: Column<R>, rows: readonly R[]): unknown {
	if (!column.total) return undefined;
	if (column.total !== 'sum') return column.total(rows);
	return rows.reduce((sum, r) => {
		const v = column.value(r);
		return typeof v === 'number' && !Number.isNaN(v) ? sum + v : sum;
	}, 0);
}

// ── order ──────────────────────────────────────────────────────────────────

/** "-price,name": by price from the highest, then by name. As the address holds it. */
export function readSort(text: string): SortKey[] {
	return text
		.split(',')
		.filter(Boolean)
		.map((part) =>
			part.startsWith('-') ? { id: part.slice(1), down: true } : { id: part, down: false }
		);
}
export const writeSort = (keys: readonly SortKey[]) =>
	keys.map((k) => (k.down ? '-' : '') + k.id).join(',');

/**
 * The order after a press on a heading: up, down, and then gone, so a choice that
 * is not wanted any more can be taken back. `more` keeps the others.
 */
export function nextSort(keys: readonly SortKey[], id: string, more = false): SortKey[] {
	const now = keys.find((k) => k.id === id);
	const others = more ? keys.filter((k) => k.id !== id) : [];
	if (!now) return [...others, { id, down: false }];
	if (now.down) return others;
	return more ? keys.map((k) => (k === now ? { id, down: true } : k)) : [{ id, down: true }];
}

const words = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

function compareValues(a: unknown, b: unknown): number {
	if (typeof a === 'number' && typeof b === 'number') return a - b;
	if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
	return words.compare(String(a), String(b));
}

/** Rows without a value stand last in both directions: nothing is not a low value. */
export function comparing<R>(columns: readonly Column<R>[], keys: readonly SortKey[]) {
	const by = keys.flatMap((k) => {
		const column = columns.find((c) => c.id === k.id && c.sort !== false);
		return column ? [{ value: column.value, down: k.down }] : [];
	});
	if (!by.length) return undefined;
	return (a: R, b: R): number => {
		for (const { value, down } of by) {
			const x = value(a);
			const y = value(b);
			if (isMissing(x) || isMissing(y)) {
				if (isMissing(x) && isMissing(y)) continue;
				return isMissing(x) ? 1 : -1;
			}
			const c = compareValues(x, y);
			if (c) return down ? -c : c;
		}
		return 0;
	};
}

// ── widths ─────────────────────────────────────────────────────────────────

/** Enough rows to know a column by. The rest may be cut off, never misaligned. */
const SAMPLE = 2000;

export type Tracks = {
	/** For `grid-template-columns`, the same on every row. */
	columns: string;
	/** Narrower than this, the table scrolls sideways. */
	min: string;
	/** Characters per column, for the bars drawn while loading. */
	chars: number[];
};

/**
 * Column widths from the length of the texts. Every row is laid out by itself, so
 * a long list can draw only what is visible; the widths have to be the same
 * whatever that is, which rules out letting the browser measure.
 */
export function tracksOf<R>(
	columns: readonly Column<R>[],
	rows: readonly R[],
	textOf: (column: Column<R>, row: R) => string,
	/** What stands at a column's foot. */
	foot: (column: Column<R>) => string = () => '',
	/** Room before the first text, in rem: a handle, an arrow. */
	lead = 0
): Tracks {
	// Spread over all of them: in order, the long ones may all be at the end.
	const step = Math.ceil(rows.length / SAMPLE);
	const sample = step > 1 ? rows.filter((_, i) => i % step === 0) : rows;
	const chars = columns.map((c, i) => {
		if (c.width) return c.width;
		// Headings are smaller, but keep room for the arrow.
		let most = Math.max(
			Math.max(c.label.length, c.note?.length ?? 0) * 0.9 + 3,
			foot(c).length * 1.1
		);
		for (const r of sample) {
			if (c.badge) most = Math.max(most, (c.badge(r)?.label.length ?? 0) * 0.95 + 3);
			else if (!c.cell)
				most = Math.max(most, textOf(c, r).length, (c.detail?.(r)?.length ?? 0) * 0.9);
		}
		most = Math.ceil(most) + (c.bar ? 10 : 0);
		return i === 0 ? Math.max(14, Math.min(24, most)) : Math.min(28, most);
	});
	const tracks = columns.map((c, i) => {
		const least = `calc(${chars[i]}ch + ${i ? 1 : 1 + lead}rem)`;
		if (i > 0 && (c.width || isRight(c, sample) || c.badge || c.cell)) return least;
		return `minmax(${least}, ${chars[i]! * (i ? 1 : 2)}fr)`;
	});
	const sum = chars.reduce((a, b) => a + b, 0);
	return {
		columns: tracks.join(' '),
		min: `calc(${sum}ch + ${columns.length + lead + 1}rem)`,
		chars
	};
}

// ── which ones ─────────────────────────────────────────────────────────────

/** The shown columns in their declared order. The first says what the row is and stays. */
export function shownColumns<R>(all: readonly Column<R>[], chosen: readonly string[] | undefined) {
	return all.filter((c, i) => i === 0 || (chosen ? chosen.includes(c.id) : !c.off));
}

export type ColumnGroup<R> = { name: string; columns: Column<R>[] };

/** What can be chosen, by heading. */
export function choosable<R>(all: readonly Column<R>[]): ColumnGroup<R>[] {
	const groups: ColumnGroup<R>[] = [];
	for (const c of all.slice(1)) {
		const name = c.group ?? '';
		const group = groups.find((g) => g.name === name);
		if (group) group.columns.push(c);
		else groups.push({ name, columns: [c] });
	}
	return groups;
}
