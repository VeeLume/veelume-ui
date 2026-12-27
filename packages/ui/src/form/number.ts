/**
 * Locale-aware number parsing.
 *
 * Formatting is easy (`Intl.NumberFormat`); PARSING is the gap, and it is a
 * real one. A German user types `1.234,56`. A native `<input type="number">` on
 * an en-US browser silently rejects the comma, and `Number("1.234,56")` is
 * `NaN`. bits-ui has no number field, so this is owed rather than optional.
 *
 * Separators are asked of the runtime rather than hardcoded per region:
 * de-DE groups with `.` and decimates with `,`, fr-FR groups with a narrow
 * no-break space, en-US is the reverse of de-DE. A lookup table would be wrong
 * within a year.
 */

const cache = new Map<string, { group: string; decimal: string }>();

export function localeSeparators(locale: string): { group: string; decimal: string } {
	let hit = cache.get(locale);
	if (hit) return hit;
	let group = ',';
	let decimal = '.';
	try {
		const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
		group = parts.find((p) => p.type === 'group')?.value ?? group;
		decimal = parts.find((p) => p.type === 'decimal')?.value ?? decimal;
	} catch {
		/* fall through to the en-US-ish default */
	}
	hit = { group, decimal };
	cache.set(locale, hit);
	return hit;
}

/**
 * Parse what a user typed, in their locale. Returns `null` for anything that is
 * not a number — including the empty string, so a caller can distinguish
 * "cleared" from "zero".
 *
 * Uses split/join rather than a regex: the group separator is often `.`, and
 * building a regex from it invites an escaping bug that only shows up in one
 * locale.
 */
export function parseLocaleNumber(input: string, locale: string): number | null {
	const { group, decimal } = localeSeparators(locale);
	let s = input.trim();
	if (!s) return null;

	// Every kind of space, including the narrow no-break space fr-FR groups with.
	s = s.replace(/[\s  ]/g, '');
	s = s.split(group).join('');
	if (decimal !== '.') s = s.split(decimal).join('.');
	// Anything left that is not a digit, sign or point is not ours to guess at.
	s = s.replace(/[^0-9.\-+]/g, '');

	if (!s || s === '-' || s === '+' || s === '.') return null;
	const n = Number(s);
	return Number.isFinite(n) ? n : null;
}

export function formatLocaleNumber(
	value: number,
	locale: string,
	options?: Intl.NumberFormatOptions
): string {
	try {
		return new Intl.NumberFormat(locale, options).format(value);
	} catch {
		return String(value);
	}
}

/** How a number is stored and how it is written, where those differ. */
export type NumberLook = {
	format?: Intl.NumberFormatOptions;
	/** Stored = shown × scale: a cents column edited as euros. */
	scale?: number;
};

/** `Intl` shows a stored 0.19 as "19 %", so 19 is also what a reader types. */
const shownPerStored = ({ format, scale = 1 }: NumberLook) =>
	(format?.style === 'percent' ? 100 : 1) / scale;

/** 0.07 × 100 is 7.000000000000001 to a computer, and never to a reader. */
const clean = (n: number) => Number(n.toPrecision(14));

/** A stored number as it reads: "1.234,50 €". */
export function showNumber(stored: number | null, locale: string, look: NumberLook = {}): string {
	if (stored == null) return '';
	return formatLocaleNumber(stored / (look.scale ?? 1), locale, look.format);
}

/** The same for typing: every digit it has, and nothing to type around. */
export function editNumber(stored: number | null, locale: string, look: NumberLook = {}): string {
	if (stored == null) return '';
	return formatLocaleNumber(clean(stored * shownPerStored(look)), locale, {
		useGrouping: false,
		maximumFractionDigits: 20
	});
}

/** What was typed, as it is stored. Null is an empty field, undefined no number. */
export function readNumber(
	text: string,
	locale: string,
	look: NumberLook = {}
): number | null | undefined {
	if (!text.trim()) return null;
	const n = parseLocaleNumber(text, locale);
	return n == null ? undefined : clean(n / shownPerStored(look));
}
