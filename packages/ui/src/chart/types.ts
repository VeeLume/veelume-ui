/** The arithmetic behind the charts. Pure, so it is tested directly. */
import type { FigureUnit } from '../format/figure.js';
import { writeFigure } from '../format/figure.js';
import type { Format } from '../format/index.js';

/** One place along the bottom. `title` is what the card says there: the full date. */
export type ChartPoint = { label: string; title?: string };

/** One value per point; `null` where there is none, which is not zero. */
export type ChartSeries = { label: string; values: readonly (number | null)[] };

export type ChartAxis = { min: number; max: number; ticks: number[]; step: number };

export const isValue = (v: number | null | undefined): v is number =>
	v !== null && v !== undefined && Number.isFinite(v);

// ── the scale ────────────────────────────────────────────────────────────────

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** Time is not counted in tens. */
const TIMES = [
	...[1, 2, 5, 10, 15, 30].map((n) => n * SECOND),
	...[1, 2, 5, 10, 15, 30].map((n) => n * MINUTE),
	...[1, 2, 3, 6, 12].map((n) => n * HOUR)
];

/** The next round number from `raw` on. `whole` for what is counted: no half orders. */
export function roundStep(raw: number, whole = false, round = [1, 2, 2.5, 5, 10]): number {
	const least = whole ? Math.max(1, raw) : raw;
	const power = 10 ** Math.floor(Math.log10(least));
	const steps = round.map((s) => s * power);
	const fits = steps.find((s) => s >= least * (1 - 1e-9) && (!whole || Number.isInteger(s)));
	return fits ?? 10 * power;
}

/**
 * A scale of about `parts` steps between round numbers. It always holds zero: a bar
 * is only as long as its value from there, and a line from anywhere else makes a
 * small change look like a large one.
 */
export function axisOf(
	values: readonly (number | null)[],
	parts: number,
	{ kind, digits }: FigureUnit = {}
): ChartAxis {
	const real = values.filter(isValue);
	const low = Math.min(0, ...real);
	let high = Math.max(0, ...real);
	if (high === low) high = 1;
	const raw = (high - low) / Math.max(1, parts);
	const whole = (!kind || kind === 'number') && !digits && real.every(Number.isInteger);
	const step =
		kind === 'duration'
			? (TIMES.find((t) => t >= raw) ?? DAY * roundStep(raw / DAY, true))
			: roundStep(raw, whole);
	const from = Math.floor(low / step + 1e-9);
	const to = Math.ceil(high / step - 1e-9);
	const ticks = Array.from({ length: to - from + 1 }, (_, i) =>
		Number(((from + i) * step).toPrecision(12))
	);
	return { min: ticks[0], max: ticks[ticks.length - 1], ticks, step };
}

/** A number of the scale, as short as it can be: from 10,000 on without its zeros. */
export function writeTick(value: number, axis: ChartAxis, unit: FigureUnit, format: Format) {
	const { kind } = unit;
	if (kind === 'duration') return value ? format.duration(value) : format.number(0);
	if (kind === 'percent' || kind === 'change') {
		const digits = axis.step < 0.01 ? 1 : 0;
		return writeFigure(value, { kind, digits }, format);
	}
	const size = Math.max(Math.abs(axis.min), Math.abs(axis.max));
	const options: Intl.NumberFormatOptions =
		size >= 10_000
			? { notation: 'compact', maximumFractionDigits: 2, useGrouping: 'always' }
			: { maximumFractionDigits: axis.step < 1 ? 2 : 0 };
	if (kind === 'money') {
		const least = size < 10_000 && axis.step < 1 ? 2 : 0;
		return format.number(value, {
			style: 'currency',
			currency: 'EUR',
			minimumFractionDigits: least,
			...options
		});
	}
	const text = format.number(value, options);
	return unit.unit ? `${text}\u00a0${unit.unit}` : text;
}

// ── along the bottom ─────────────────────────────────────────────────────────

const EVERY = [1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 50, 60];

/** Which labels have room: every one, every second and so on, in steps people count in. */
export function everyNth(slot: number, room: number): number {
	if (!(slot > 0)) return 1;
	const least = room / slot;
	return EVERY.find((n) => n >= least) ?? Math.ceil(least / 50) * 50;
}

/**
 * The places whose labels are written. A label that repeats the one before it stands
 * once, where its stretch begins: every day of a year named by its month says each
 * month once.
 */
export function labelsThatFit(labels: readonly string[], slot: number, room: number): number[] {
	const starts = labels.flatMap((l, i) => (i === 0 || l !== labels[i - 1] ? [i] : []));
	const nth = everyNth((slot * labels.length) / Math.max(1, starts.length), room);
	return starts.filter((_, n) => n % nth === 0);
}

/** A bar as thick as its place allows, and no thicker than reads well. */
export const barWidth = (slot: number) =>
	slot < 6 ? Math.max(1, slot * 0.8) : Math.min(24, slot * 0.7);

/**
 * The stretches without a gap, as places. A line drawn over a missing value would
 * claim one.
 */
export function runsOf(values: readonly (number | null)[]): number[][] {
	const runs: number[][] = [];
	let open: number[] | null = null;
	values.forEach((v, i) => {
		if (!isValue(v)) open = null;
		else if (open) open.push(i);
		else runs.push((open = [i]));
	});
	return runs;
}

/** The last place that has a value: where a chart is read first. */
export function lastValued(series: readonly ChartSeries[]): number {
	const values = series[0]?.values ?? [];
	for (let i = values.length - 1; i >= 0; i--) if (isValue(values[i])) return i;
	return 0;
}

// ── a distribution ───────────────────────────────────────────────────────────

/** How many lie from `from` up to `to`. All of them are equally wide. */
export type ChartBucket = {
	from: number;
	to: number;
	count: number;
	/** The highest one in it, where there is nothing between whole numbers: days, pieces. */
	last?: number;
};

/** Buckets between round numbers, about `parts` of them. Whole values are never
 *  split into halves. */
export function bucketsOf(values: readonly number[], parts = 12): ChartBucket[] {
	const real = values.filter(isValue);
	if (!real.length) return [];
	const low = Math.min(...real);
	const high = Math.max(...real);
	// To the nearer round number, not the next larger one: a few buckets more do no harm.
	const whole = real.every(Number.isInteger);
	const step = roundStep(((high - low) / Math.max(1, parts) || 1) / 1.5, whole, [1, 2, 5, 10]);
	const from = Math.floor(low / step + 1e-9);
	// The highest value belongs into a bucket too, also when it is a round number.
	const count = Math.max(1, Math.floor(high / step + 1e-9) - from + 1);
	const at = (i: number) => Number(((from + i) * step).toPrecision(12));
	const buckets = Array.from({ length: count }, (_, i) => ({
		from: at(i),
		to: at(i + 1),
		count: 0,
		...(whole ? { last: at(i + 1) - 1 } : {})
	}));
	for (const v of real) {
		buckets[Math.min(count - 1, Math.max(0, Math.floor(v / step + 1e-9) - from))].count++;
	}
	return buckets;
}
