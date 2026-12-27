/**
 * The workshop's orders: what one is, and enough of them to need a search. Every
 * date is counted from today, so there is always something late and something due
 * this week.
 */
import { JOBS, rate } from './house.svelte';

export type Item = {
	id: string;
	what: string;
	amount: number | null;
	unit: string;
	/** For one of the unit. */
	price_cents: number | null;
};

export type Happened = { at: string; what: string };

export type Order = {
	id: string;
	title: string;
	customer: string;
	due: string | null;
	/** The step it is in, from 0. `STEPS.length` once it is delivered. */
	step: number;
	delivered: string | null;
	/** What keeps it from going on, and until when. */
	waiting: string | null;
	waiting_until: string | null;
	hours: number;
	planned: number;
	/** Agreed with the customer. Null leaves it to the material and the hours. */
	price_cents: number | null;
	people: string[];
	items: Item[];
	note: string;
	history: Happened[];
};

export const STEPS = [
	{ label: 'Drawing', done: 'Drawing done' },
	{ label: 'Material', done: 'Material is here' },
	{ label: 'Cutting', done: 'Cutting done' },
	{ label: 'Assembly', done: 'Assembly done' },
	{ label: 'Finishing', done: 'Finishing done' },
	{ label: 'Delivery', done: 'Delivered' }
] as const;

export const CUSTOMERS = [
	'Harbour School',
	'Lindqvist and Sons',
	'Café Morgenrot',
	'Dr. Amara Okafor',
	'Northside Library',
	'Marsh Dental Practice',
	'Hotel Zur Linde',
	'Ada Fischer',
	'Tomasz Nowak',
	'The Association of Friends of the Old Town Theatre',
	'Pike Street Bakery',
	'Ingrid Solberg'
];
export const PEOPLE = Object.keys(JOBS);
export const UNITS = ['m²', 'm', 'pieces', 'l'];

const DAY = 86_400_000;
/** The day so many days from today, as it is stored. */
export function dayFromNow(days: number): string {
	const d = new Date(Date.now() + days * DAY);
	return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
		.map((n) => String(n).padStart(2, '0'))
		.join('-');
}

export const material = (o: Pick<Order, 'items'>) =>
	o.items.reduce((sum, i) => sum + (i.amount ?? 0) * (i.price_cents ?? 0), 0);
export const workedOut = (o: Pick<Order, 'items' | 'planned'>) => material(o) + o.planned * rate();
export const priceOf = (o: Order) => o.price_cents ?? workedOut(o);

export const isDone = (o: Order) => o.step >= STEPS.length;
export const isLate = (o: Order) => !isDone(o) && !!o.due && o.due < dayFromNow(0);

/** Under which heading an open order stands. */
export const WHEN = {
	late: 'Late',
	week: 'This week',
	next: 'Next week',
	later: 'Later',
	never: 'No date yet'
};
export type When = keyof typeof WHEN;
export function whenDue(o: Order): When {
	if (!o.due) return 'never';
	if (isLate(o)) return 'late';
	// Weeks begin on Monday.
	const left = 7 - ((new Date().getDay() + 6) % 7);
	if (o.due < dayFromNow(left)) return 'week';
	return o.due < dayFromNow(left + 7) ? 'next' : 'later';
}

// ── the ones it starts with ────────────────────────────────────────────────
const THINGS: [title: string, planned: number][] = [
	['Benches, set of 12', 46],
	['Reception desk', 38],
	['Shelves for the reading room', 64],
	['Walnut table', 22],
	['Window frames', 30],
	['Staircase with a railing', 88],
	['Bookcase', 18],
	['Kitchen island', 41],
	['Doors, set of 5', 35],
	['Wardrobe', 27],
	['Counter with a glass front', 33],
	['Garden table', 14],
	['Bed frame', 16],
	['Display case for the foyer, with lighting and three lockable drawers', 52],
	['Coat racks', 9],
	['Conference table', 44]
];
const GOODS: Omit<Item, 'id'>[] = [
	{ what: 'Oak boards, 24 mm', amount: 14, unit: 'm²', price_cents: 6150 },
	{ what: 'Pine battens, 24 × 48 mm', amount: 32, unit: 'm', price_cents: 280 },
	{ what: 'Hinges, brass, 60 mm', amount: 8, unit: 'pieces', price_cents: 1190 },
	{ what: 'Hard wax oil, clear', amount: 2.5, unit: 'l', price_cents: 2840 },
	{ what: 'Walnut veneer, 1 mm', amount: 6, unit: 'm²', price_cents: 8900 },
	{ what: 'Drawer slides, 450 mm', amount: 6, unit: 'pieces', price_cents: 1475 },
	{ what: 'Glass, tempered, 6 mm', amount: 1.8, unit: 'm²', price_cents: 11400 }
];
const REASONS = ['oak veneer', 'the glass panels', 'the customer to confirm the drawing'];

/** How much longer or shorter than usual the delivered ones took, and their hours. */
const LONGER = [1, 0.7, 1.3, 0.9, 1.8, 1.1, 0.8, 1.2, 1, 2.4];
const HARDER = [1.02, 0.94, 1.1, 1.25, 0.98, 1.4, 1.05, 0.9, 1.12, 1];
/** Days between the day it was due and the day it went out. */
const EARLY = [2, 0, 5, -3, 1, 4, -9, 0, 3, -1];
/** What part of the time each step takes: waiting for the material, above all. */
const SHARES = [0.14, 0.29, 0.12, 0.21, 0.16, 0.08];

function make(i: number): Order {
	const [title, planned] = THINGS[i % THINGS.length];
	const open = i < 34;
	const nth = i - 34;
	const ago = 3 + nth * 5;
	const took = Math.round((8 + planned * 0.6) * LONGER[(nth * 7) % LONGER.length]);
	const age = open ? 6 + ((i * 7) % 60) : ago + took;
	/** Days ago that a step was done. */
	const doneAt = (n: number) =>
		open
			? Math.max(0.1, age - ((n + 1) * age) / (step + 1))
			: age - took * SHARES.slice(0, n + 1).reduce((sum, s) => sum + s, 0);
	const step = open ? (i * 5 + 2) % STEPS.length : STEPS.length;
	const waits = open && i % 8 === 3;
	const at = (days: number) => new Date(Date.now() - days * DAY).toISOString();
	const delivered = open ? null : dayFromNow(-ago);
	return {
		id: String(1094 - i),
		title,
		customer: CUSTOMERS[(i * 5 + 1) % CUSTOMERS.length],
		due: open
			? i % 9 === 7
				? null
				: dayFromNow([-4, 2, 16, 27, 5, 23, 47, 11, 38, -11, 55][i % 11])
			: dayFromNow(EARLY[nth % EARLY.length] - ago),
		step,
		delivered,
		waiting: waits ? REASONS[i % REASONS.length] : null,
		waiting_until: waits && i % 16 === 3 ? dayFromNow(8) : null,
		hours: open
			? Math.round((planned * step) / STEPS.length)
			: Math.round(planned * HARDER[(nth * 3) % HARDER.length]),
		planned,
		price_cents: i % 4 === 1 ? planned * 9000 : null,
		people:
			i % 6 === 5
				? []
				: PEOPLE.filter((_, n) => n === (i * 3) % 5 || (i % 2 === 1 && n === (i * 3 + 2) % 5)),
		items:
			i % 10 === 6
				? []
				: Array.from({ length: 2 + (i % 4) }, (_, n) => ({
						...GOODS[(i + n * 2) % GOODS.length],
						id: `${i}-${n}`
					})),
		note:
			i % 3 === 0 ? 'Delivery through the yard, the lift is too short for the long boards.' : '',
		history: [
			{ at: at(age), what: 'Order taken' },
			...STEPS.slice(0, step).map((s, n) => ({
				at: at(doneAt(n)),
				what: s.done as string
			})),
			...(waits ? [{ at: at(0.05), what: `Waiting for ${REASONS[i % REASONS.length]}` }] : [])
		]
	};
}

export const seed = (): Order[] => Array.from({ length: 96 }, (_, i) => make(i));
