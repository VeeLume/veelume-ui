/** Moving through the rows of a list by keys: the arithmetic, without a page. Tested. */
import { fold } from '../form/options.js';

/** The keys of the rows as they stand: one in a line, several for tiles, none for a
 *  heading. */
export type Lines = readonly (readonly string[])[];

/** Rows a press of Page Down goes. */
const PAGE = 10;

/** The row a key leads to from `from`, or null when it is no such key or nothing is
 *  there. Without `from` it is the first or last one. */
export function nextRow(lines: Lines, from: string | null, key: string): string | null {
	const all = lines.flat();
	if (key === 'Home') return all[0] ?? null;
	if (key === 'End') return all.at(-1) ?? null;
	const at = from === null ? -1 : all.indexOf(from);
	const by = { ArrowDown: 1, ArrowUp: -1, PageDown: PAGE, PageUp: -PAGE }[key];
	const side = { ArrowRight: 1, ArrowLeft: -1 }[key];
	if (at < 0) return by ? (all[by > 0 ? 0 : all.length - 1] ?? null) : null;

	const tiles = lines.some((l) => l.length > 1);
	if (side) return tiles ? (all[at + side] ?? null) : null;
	if (!by) return null;
	if (!tiles) return all[Math.max(0, Math.min(all.length - 1, at + by))] ?? null;

	const filled = lines.filter((l) => l.length);
	const line = filled.findIndex((l) => l.includes(from!));
	const lane = filled[line]!.indexOf(from!);
	const step = Math.abs(by) === 1 ? by : Math.sign(by) * 3;
	const to = filled[Math.max(0, Math.min(filled.length - 1, line + step))]!;
	// A shorter last line has nothing right below.
	return to[Math.min(lane, to.length - 1)] ?? null;
}

/**
 * The next row whose title begins with what was typed. One letter goes on from the
 * row after this one, and the same letter again to the one after that; more letters
 * stay where they already fit.
 */
export function rowNamed(
	rows: readonly { key: string; title: string }[],
	from: string | null,
	typed: string
): string | null {
	const letters = fold(typed);
	const same = [...letters].every((l) => l === letters[0]);
	const wanted = same ? letters.slice(0, 1) : letters;
	const start = rows.findIndex((r) => r.key === from) + (same ? 1 : 0);
	for (let i = 0; i < rows.length; i++) {
		const row = rows[(Math.max(0, start) + i) % rows.length]!;
		if (fold(row.title).startsWith(wanted)) return row.key;
	}
	return null;
}
