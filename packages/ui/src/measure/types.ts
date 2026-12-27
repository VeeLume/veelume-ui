/** The arithmetic behind the figures and bars. Pure, so it is tested directly. */

import type { Tone } from '../theme/types.js';

/** Kept inside the bar: 7 of 5 fills it and no more; the text says the rest. */
const inside = (share: number) => (Number.isFinite(share) ? Math.min(1, Math.max(0, share)) : 0);

export const shareOf = (value: number, total: number) => (total > 0 ? inside(value / total) : 0);

// ── Parts of a whole ─────────────────────────────────────────────────────────

export type BarPart = { key: string; label: string; value: number; tone: Tone };

export type Split = {
	/** Each part with its share of the whole, those of nothing left out. */
	drawn: { part: BarPart; share: number }[];
	/** What the parts leave of `total`. 0 when they fill it, or without one. */
	rest: number;
};

/**
 * The parts as shares. Without a `total` they are the whole; parts that come to
 * more than the total are the whole as well, so none runs out of the bar.
 */
export function splitUp(parts: readonly BarPart[], total?: number): Split {
	const real = parts.filter((p) => p.value > 0);
	const sum = real.reduce((n, p) => n + p.value, 0);
	const whole = Math.max(sum, total ?? 0);
	return {
		drawn: real.map((part) => ({ part, share: shareOf(part.value, whole) })),
		rest: Math.max(0, (total ?? 0) - sum)
	};
}

// ── A stretch of a scale ─────────────────────────────────────────────────────

/**
 * The scale several bars share, which is what makes them comparable. `log` is
 * for values that span tens and tens of thousands; it needs a `min` above 0.
 */
export type Scale = {
	min: number;
	max: number;
	log?: boolean;
	/** The values the axis names and the bars draw a line at. */
	ticks?: readonly number[];
};

/** One of several bars with how much of its whole. The words are the share in percent
 *  unless `text` says it better. */
export type ShareRow = {
	key: string;
	label: string;
	/** `null` when it is not known. */
	value: number | null;
	/** The whole. 1 when `value` is a share already. */
	total?: number;
	text?: string;
	missing?: string;
	tone?: Tone;
	href?: string;
};

/** One bar among several, by its name. `mark` is the value that matters most. */
export type RangeRow = {
	key: string;
	label: string;
	from: number;
	to: number;
	mark?: number;
	tone?: Tone;
};

/** Where a value sits, from 0 to 1. Past an end it sits at that end. */
export function placeOn(scale: Scale, value: number): number {
	const { min, max, log } = scale;
	if (!(max > min)) return 0;
	if (!log) return inside((value - min) / (max - min));
	if (!(min > 0) || value <= 0) return 0;
	return inside(Math.log(value / min) / Math.log(max / min));
}

/**
 * The ticks that have room for their words: the first and the last always, and
 * between them those that keep `room` pixels to the ones already kept.
 */
export function ticksThatFit(scale: Scale, width: number, room: number): number[] {
	const ticks = [...(scale.ticks ?? [])];
	if (ticks.length < 3 || width <= 0) return ticks;
	const x = (v: number) => placeOn(scale, v) * width;
	const last = ticks[ticks.length - 1];
	const kept = [ticks[0]];
	for (const t of ticks.slice(1, -1)) {
		if (x(t) - x(kept[kept.length - 1]) >= room && x(last) - x(t) >= room) kept.push(t);
	}
	return [...kept, last];
}

// ── Steps ────────────────────────────────────────────────────────────────────

export type ProgressStep = { label: string; detail?: string };

/** How full each step is, from 0 to 1. `current` past the last means all are done. */
export const stepFills = (count: number, current: number, part = 0): number[] =>
	Array.from({ length: count }, (_, i) => (i < current ? 1 : i === current ? inside(part) : 0));
