/**
 * What lies on the workshop's shelves: enough of it to need a table, with what each
 * supplier asks for it and what came in and went out.
 */
import type { Tone } from '@veelume/ui';
import { dayFromNow } from './orders';

/** What one supplier asks, now and over the last year. */
export type Offer = {
	supplier: string;
	price_cents: number;
	lowest_cents: number;
	highest_cents: number;
	/** Until it is here. */
	days: number;
	/** They sell no less than this. */
	least: number;
};

/** Above zero came in, below zero went out. */
export type Move = { at: string; amount: number; what: string; order?: string };

export type Material = {
	id: string;
	name: string;
	kind: string;
	/** Which wood, for what is made of one. */
	wood: string | null;
	unit: string;
	shelf: string;
	stock: number;
	/** Below this it is ordered again. */
	enough: number;
	/** The one it usually comes from, among its offers. */
	supplier: string;
	offers: Offer[];
	moves: Move[];
	coming: { amount: number; supplier: string; due: string } | null;
};

export const SUPPLIERS = [
	'Elm Timber',
	'Olsen Boards',
	'Ravensworth and Daughters',
	'Karsten Fittings',
	'Pike Glass and Paint'
];

export type Level = 'out' | 'low' | 'enough';
export const LEVELS: Record<Level, { label: string; tone: Tone }> = {
	out: { label: 'Out', tone: 'destructive' },
	low: { label: 'Low', tone: 'warning' },
	enough: { label: 'In stock', tone: 'neutral' }
};
export const levelOf = (m: Material): Level =>
	m.stock <= 0 ? 'out' : m.stock < m.enough ? 'low' : 'enough';

export const offerOf = (m: Material) =>
	m.offers.find((o) => o.supplier === m.supplier) ?? m.offers[0];
export const worthOf = (m: Material) => m.stock * offerOf(m).price_cents;
export const lastDelivery = (m: Material) => m.moves.find((v) => v.amount > 0)?.at ?? null;

/** What there was at the end of each of the last weeks, worked out backwards. */
export function weekly(m: Material, weeks = 12): { at: string; stock: number }[] {
	return Array.from({ length: weeks }, (_, i) => {
		const day = dayFromNow(-(weeks - 1 - i) * 7);
		const since = m.moves.filter((v) => dayOf(v.at) > day).reduce((sum, v) => sum + v.amount, 0);
		return { at: day, stock: round(m.stock - since) };
	});
}
const dayOf = (at: string) => {
	const d = new Date(at);
	return dayFromNow((d.getTime() - Date.now()) / 86_400_000);
};
/** Amounts have one decimal at most, which adding them up would spoil. */
export const round = (n: number) => Math.round(n * 10) / 10;

// ── the ones it starts with ────────────────────────────────────────────────
type Thing = Pick<Material, 'name' | 'kind' | 'wood' | 'unit'> & { cents: number; from: number[] };

const WOODS: [string, number][] = [
	['Oak', 6150],
	['Ash', 5400],
	['Beech', 3900],
	['Walnut', 11800],
	['Larch', 3400],
	['Maple', 6900],
	['Cherry', 8200],
	['Pine', 2100],
	['Elm', 7300],
	['Birch', 3700],
	['Douglas fir', 3100],
	['Pear', 9600]
];
const grid = <A, B>(as: readonly A[], bs: readonly B[]) =>
	as.flatMap((a) => bs.map((b) => [a, b] as const));

const THINGS: Thing[] = [
	...grid(WOODS, [18, 24, 32, 45, 60]).map(([[wood, cents], mm]) => ({
		name: `${wood} boards, ${mm} mm`,
		kind: 'Boards',
		wood,
		unit: 'm²',
		cents: Math.round((cents * mm) / 240) * 10,
		from: [0, 1, 2]
	})),
	...grid(WOODS.slice(0, 8), ['24 × 48', '30 × 50', '45 × 45', '45 × 95']).map(
		([[wood, cents], size], i) => ({
			name: `${wood} battens, ${size} mm`,
			kind: 'Battens',
			wood,
			unit: 'm',
			cents: Math.round((cents * (1 + (i % 4) * 0.4)) / 75) * 10,
			from: [0, 1]
		})
	),
	...grid(WOODS, [1, 3]).map(([[wood, cents], mm]) => ({
		name: `${wood} veneer, ${mm} mm`,
		kind: 'Veneer',
		wood,
		unit: 'm²',
		cents: Math.round((cents * (mm + 2)) / 40) * 10,
		from: [1, 2]
	})),
	...grid(
		[
			['Birch plywood', 2900],
			['Beech plywood', 3400],
			['MDF', 1100],
			['MDF for damp rooms', 1700],
			['Chipboard, coated white', 1300],
			['Solid core board', 2500]
		] as const,
		[6, 9, 12, 16, 19, 25]
	).map(([[name, cents], mm]) => ({
		name: `${name}, ${mm} mm`,
		kind: 'Panels',
		wood: null,
		unit: 'm²',
		cents: Math.round((cents * mm) / 120) * 10,
		from: [0, 1, 2]
	})),
	...grid(['brass', 'steel', 'black'], [40, 60, 80, 100]).map(([metal, mm]) => ({
		name: `Hinges, ${metal}, ${mm} mm`,
		kind: 'Fittings',
		wood: null,
		unit: 'pieces',
		cents: 300 + mm * (metal === 'brass' ? 15 : 7),
		from: [3, 2]
	})),
	...[300, 350, 400, 450, 500, 550, 600].map((mm) => ({
		name: `Drawer slides, ${mm} mm`,
		kind: 'Fittings',
		wood: null,
		unit: 'pieces',
		cents: 800 + mm * 1.5,
		from: [3, 2]
	})),
	...grid(['brass', 'steel', 'black', 'oak'], [96, 128, 160, 192]).map(([look, mm]) => ({
		name: `Handles, ${look}, ${mm} mm`,
		kind: 'Fittings',
		wood: null,
		unit: 'pieces',
		cents: 250 + mm * 4,
		from: [3, 2]
	})),
	...grid(['3 × 30', '4 × 40', '4 × 60', '5 × 60', '5 × 80', '6 × 100'], ['zinc', 'brass']).map(
		([size, metal], i) => ({
			name: `Wood screws, ${size} mm, ${metal}`,
			kind: 'Screws',
			wood: null,
			unit: 'boxes',
			cents: 540 + i * 85,
			from: [3]
		})
	),
	...grid(['clear', 'tempered', 'frosted'], [4, 6, 8, 10]).map(([sort, mm]) => ({
		name: `Glass, ${sort}, ${mm} mm`,
		kind: 'Glass',
		wood: null,
		unit: 'm²',
		cents: mm * (sort === 'clear' ? 900 : 1900),
		from: [4, 2]
	})),
	...[
		'Hard wax oil, clear',
		'Hard wax oil, white',
		'Lacquer, matt',
		'Lacquer, gloss',
		'Linseed oil',
		'Stain, walnut',
		'Wood glue',
		'Wood glue for damp rooms, slow setting, in the large canister'
	].map((name, i) => ({
		name,
		kind: 'Finishes and glue',
		wood: null,
		unit: 'l',
		cents: 2840 - i * 190,
		from: [4, 2, 3]
	}))
];

const USED_FOR = ['Shelves', 'A repair', 'Samples', 'The workshop itself'];
const at = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

function make(t: Thing, i: number): Material {
	const n = i * 7 + 3;
	const enough = [10, 20, 15, 30, 25][i % 5];
	const stock = n % 23 === 0 ? 0 : n % 11 === 0 ? 1 + (n % (enough - 2)) : enough + ((n * 13) % 70);
	const offers = t.from.map((s, k): Offer => {
		const price = Math.max(100, Math.round((t.cents * (100 + ((n + k * 11) % 23) - 8)) / 100));
		return {
			supplier: SUPPLIERS[s],
			price_cents: price,
			lowest_cents: Math.round(price * (0.98 - ((n + k) % 4) * 0.05)),
			highest_cents: Math.round(price * (1.02 + ((n * 3 + k) % 5) * 0.07)),
			days: 2 + ((n + k * 5) % 13),
			least: [1, 5, 10, 20][(i + k) % 4]
		};
	});
	const supplier = offers[i % offers.length].supplier;
	const moves: Move[] = [];
	// Backwards from what there is now, so it never was less than nothing.
	for (let k = 0, left = stock; k * (4 + (i % 5)) < 90; k++) {
		const came = left > enough * 0.8 && k % 3 !== 0;
		const amount = came
			? Math.max(1, Math.round(left * 0.7))
			: -(1 + ((n + k * 3) % Math.ceil(enough / 3)));
		moves.push({
			at: at(1 + k * (4 + (i % 5)) + (n % 3)),
			amount,
			what: came ? `Delivery from ${supplier}` : USED_FOR[(i + k) % USED_FOR.length]
		});
		left -= amount;
	}
	const comes = stock < enough && i % 2 === 0;
	return {
		id: String(2001 + i),
		name: t.name,
		kind: t.kind,
		wood: t.wood,
		unit: t.unit,
		shelf: `${'ABCDEFGH'[i % 8]} ${1 + ((i * 3) % 14)}`,
		stock,
		enough,
		supplier,
		offers,
		moves,
		coming: comes
			? { amount: enough * 2, supplier, due: dayFromNow([3, 6, -2, 11][Math.floor(i / 2) % 4]) }
			: null
	};
}

export const seedStock = (): Material[] => THINGS.map(make);
