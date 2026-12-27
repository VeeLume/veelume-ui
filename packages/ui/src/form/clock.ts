/**
 * Where on a clock face a point lies. `x` and `y` run from the centre, right and
 * down, in any unit; only the ring needs one.
 */

/** How far round from twelve o'clock, 0 up to 1. */
const turn = (x: number, y: number) => (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1;

/** The hour's place on the ring, 0 (at the top) to 11. */
export const placeAt = (x: number, y: number) => Math.round(turn(x, y) * 12) % 12;

/** The minute nearest the point, in steps. */
export const minuteAt = (x: number, y: number, step: number) =>
	(Math.round((turn(x, y) * 60) / step) * step) % 60;

/** Offset from the centre of a place on a ring of radius 1. */
export const pointAt = (fraction: number) => ({
	x: Math.sin(fraction * 2 * Math.PI),
	y: -Math.cos(fraction * 2 * Math.PI)
});

/** What the region calls the two halves of the day. */
export function dayHalves(locale: string): [string, string] {
	const f = new Intl.DateTimeFormat(locale, { hour: 'numeric', hour12: true });
	const name = (h: number) =>
		f.formatToParts(new Date(2024, 0, 1, h)).find((p) => p.type === 'dayPeriod')?.value;
	return [name(1) ?? 'AM', name(13) ?? 'PM'];
}
