/** Where the cards of a start page stand: the arithmetic, without a page. */

type Side = 1 | 2 | 3 | 4;
/** Columns by rows, where there is room for four columns: `2x1` is two wide, one high. */
export type CardSize = `${Side}x${Side}`;

/** One card of an arrangement, which is a list of these in the order they are read. */
export type PlacedCard = {
	key: string;
	size: CardSize;
	/** Taken off by the user. It stays in the list, so a card that is in no list is new. */
	hidden?: true;
};

/** What the arithmetic needs to know of a card. The first size is its usual one. */
export type Sized = { key: string; sizes: readonly CardSize[] };

/**
 * How much room there is. `wide` has four columns and `medium` two. `narrow` is a
 * phone: two halves, for the smallest cards only. Everything else has the full width.
 */
export type Room = 'wide' | 'medium' | 'narrow';
export type Cell = { column: number; row: number; columns: number; rows: number };

export type Sizes = (key: string) => readonly CardSize[];

export const roomOf = (width: number): Room =>
	width >= 880 ? 'wide' : width >= 560 ? 'medium' : 'narrow';
export const columnsIn = (room: Room): number => (room === 'wide' ? 4 : 2);

export function sidesOf(size: CardSize): { columns: number; rows: number } {
	return { columns: Number(size[0]), rows: Number(size[2]) };
}

/** What a size comes to in this room. */
export function spanOf(size: CardSize, room: Room): { columns: number; rows: number } {
	const { columns, rows } = sidesOf(size);
	if (room === 'narrow') return { columns: size === '1x1' ? 1 : 2, rows };
	return { columns: Math.min(columns, columnsIn(room)), rows };
}

/** Whether something read from a store is an arrangement. */
export function isArrangement(value: unknown): value is PlacedCard[] {
	return (
		Array.isArray(value) &&
		value.every(
			(p) => p && typeof p === 'object' && typeof p.key === 'string' && /^[1-4]x[1-4]$/.test(p.size)
		)
	);
}

/**
 * The arrangement as it can be shown. What the app no longer has is dropped, and a
 * size it no longer allows becomes the usual one. A card newer than the stored
 * arrangement comes last if it usually stands on the page, and is off otherwise.
 */
export function arrangementOf(
	cards: readonly Sized[],
	usual: readonly PlacedCard[] | undefined,
	stored: readonly PlacedCard[] | null | undefined
): PlacedCard[] {
	const known = new Map(cards.map((c) => [c.key, c]));
	const taken = new Set<string>();
	const clean = (list: readonly PlacedCard[]) =>
		list.flatMap((p): PlacedCard[] => {
			const card = known.get(p.key);
			if (!card || taken.has(p.key)) return [];
			taken.add(p.key);
			const size = card.sizes.includes(p.size) ? p.size : (card.sizes[0] ?? '1x1');
			return [{ key: p.key, size, ...(p.hidden ? { hidden: true as const } : {}) }];
		});
	const first = usual ?? cards.map((c) => ({ key: c.key, size: c.sizes[0] ?? '1x1' }));
	const list = [...clean(stored ?? []), ...clean(first)];
	const rest = cards.map((c) => ({ key: c.key, size: c.sizes[0] ?? '1x1', hidden: true as const }));
	return [...list, ...clean(rest)];
}

/**
 * Where each card lands. They keep their order: each goes to the first place after
 * the one before it, and none jumps back to fill a gap. Where a gap is left beside or
 * under a card, that card grows into it if the app allows it the size; not while the
 * user arranges them (no `sizes`), when every card has the size it was given.
 */
export function cellsOf(placed: readonly PlacedCard[], room: Room, sizes: Sizes | null): Cell[] {
	const width = columnsIn(room);
	const taken = new Set<string>();
	const free = (c: Cell) =>
		every(c, (column, row) => column < width && !taken.has(`${column},${row}`));
	const take = (c: Cell) => every(c, (column, row) => !!taken.add(`${column},${row}`));
	let column = 0;
	let row = 0;
	const cells = placed.map(({ size }) => {
		const span = spanOf(size, room);
		while (!free({ column, row, ...span })) {
			if (++column + span.columns > width) {
				column = 0;
				row++;
			}
		}
		const cell = { column, row, ...span };
		take(cell);
		return cell;
	});
	if (!sizes) return cells;
	const height = Math.max(0, ...cells.map((c) => c.row + c.rows));

	return cells.map((cell, i) => {
		const spans = sizes(placed[i]!.key).map((s) => spanOf(s, room));
		const allowed = (c: Cell) =>
			spans.some((s) => s.columns === c.columns && s.rows === c.rows) ||
			// Half a row left empty on a phone looks like something is missing.
			(room === 'narrow' && c.rows === cell.rows);
		const grow = (from: Cell, side: 'columns' | 'rows'): Cell => {
			for (let by = 4; by > 0; by--) {
				const to = { ...from, [side]: from[side] + by };
				const gap =
					side === 'columns'
						? { ...from, column: from.column + from.columns, columns: by }
						: { ...from, row: from.row + from.rows, rows: by };
				if (to.row + to.rows <= height && allowed(to) && free(gap)) {
					take(gap);
					return to;
				}
			}
			return from;
		};
		return grow(grow(cell, 'columns'), 'rows');
	});
}

function every(c: Cell, is: (column: number, row: number) => boolean): boolean {
	for (let row = c.row; row < c.row + c.rows; row++) {
		for (let column = c.column; column < c.column + c.columns; column++) {
			if (!is(column, row)) return false;
		}
	}
	return true;
}

export const shownIn = (list: readonly PlacedCard[]): PlacedCard[] => list.filter((p) => !p.hidden);

/** The arrangement with a card at another place, counted among those shown. */
export function moveCard(list: readonly PlacedCard[], key: string, to: number): PlacedCard[] {
	const card = list.find((p) => p.key === key);
	if (!card) return [...list];
	const rest = list.filter((p) => p !== card);
	const before = shownIn(rest)[to];
	const at = before ? rest.indexOf(before) : rest.length;
	return [...rest.slice(0, at), card, ...rest.slice(at)];
}

export function resizeCard(list: readonly PlacedCard[], key: string, size: CardSize): PlacedCard[] {
	return list.map((p) => (p.key === key ? { ...p, size } : p));
}

/** Taken off, or put back where it was. */
export function showCard(list: readonly PlacedCard[], key: string, on: boolean): PlacedCard[] {
	return list.map((p) =>
		p.key !== key ? p : on ? { key, size: p.size } : { ...p, hidden: true as const }
	);
}

/** How much nearer another place or size has to be, so that a hand which is not quite
 *  steady does not make the cards go back and forth. */
const CLEARLY = 0.12;

/**
 * The place a dragged card would take: of all it can have, the one whose corner is
 * nearest to where it is held, in columns and rows.
 */
export function landing(
	list: readonly PlacedCard[],
	key: string,
	room: Room,
	at: { column: number; row: number }
): number {
	const now = shownIn(list).findIndex((p) => p.key === key);
	let best = { to: now, far: Infinity };
	for (let to = 0; to < shownIn(list).length; to++) {
		const order = shownIn(moveCard(list, key, to));
		const cell = cellsOf(order, room, null)[to]!;
		const far = Math.hypot(cell.column - at.column, cell.row - at.row) + (to === now ? 0 : CLEARLY);
		const nearer = Math.abs(to - now) < Math.abs(best.to - now);
		if (far < best.far - 1e-6 || (far < best.far + 1e-6 && nearer)) best = { to, far };
	}
	return best.to;
}

export type Way = 'left' | 'right' | 'up' | 'down';

/** The place an arrow key leads to: one on in the order, or past the card above or below. */
export function placeToward(cells: readonly Cell[], from: number, way: Way): number {
	if (way === 'left') return Math.max(0, from - 1);
	if (way === 'right') return Math.min(cells.length - 1, from + 1);
	const here = cells[from];
	if (!here) return from;
	let best = { to: from, far: Infinity };
	cells.forEach((c, to) => {
		const beside = c.column < here.column + here.columns && here.column < c.column + c.columns;
		const gap = way === 'up' ? here.row - (c.row + c.rows) : c.row - (here.row + here.rows);
		if (to === from || !beside || gap < 0) return;
		const far = gap * 10 + Math.abs(c.column - here.column);
		if (far < best.far) best = { to, far };
	});
	return best.to;
}

/** The size an arrow key leads to, of those the card may have. */
export function sizeToward(sizes: readonly CardSize[], size: CardSize, way: Way): CardSize {
	const from = sidesOf(size);
	const along = way === 'left' || way === 'right' ? 'columns' : 'rows';
	const across = along === 'columns' ? 'rows' : 'columns';
	const sign = way === 'left' || way === 'up' ? -1 : 1;
	let best = { size, far: Infinity };
	for (const s of sizes) {
		const to = sidesOf(s);
		const by = (to[along] - from[along]) * sign;
		const far = by + Math.abs(to[across] - from[across]) * 1.5;
		if (by > 0 && far < best.far) best = { size: s, far };
	}
	return best.size;
}

/** The size nearest to what the corner was pulled to. */
export function sizeAt(
	sizes: readonly CardSize[],
	size: CardSize,
	room: Room,
	to: { columns: number; rows: number }
): CardSize {
	const far = (s: CardSize) => {
		const span = spanOf(s, room);
		const more = s === size ? 0 : CLEARLY;
		return Math.hypot(span.columns - to.columns, span.rows - to.rows) + more;
	};
	// Two sizes can come to the same where there are fewer columns: then nothing changes.
	return sizes.reduce((best, s) => (far(s) < far(best) - 1e-6 ? s : best), size);
}
