/**
 * Who the workshop buys from: how to reach them, how they deliver, and what is kept
 * about them. Some know much, some hardly anything, as it is with contacts.
 */
import { dayFromNow } from './orders';
import { SUPPLIERS } from './stock';

export type Person = { id: string; name: string; job: string; phone: string; email: string };

export type Paper = {
	id: string;
	name: string;
	kind: string;
	/** A price list or a certificate ends some day. */
	until: string | null;
	bytes: number;
	added: string;
};

export type Delivery = {
	id: string;
	what: string;
	arrived: string;
	/** From the order until it was here, and what they had said. */
	took: number;
	promised: number;
	cost_cents: number;
};

export type Said = { id: string; at: string; who: string; text: string };

export type Supplier = {
	id: string;
	name: string;
	sells: string[];
	/** Ours with them. */
	number: string;
	phone: string;
	email: string;
	web: string;
	street: string;
	postcode: string;
	town: string;
	country: string;
	pay_within: number | null;
	least_cents: number | null;
	/** Their holidays. */
	closed_from: string | null;
	closed_until: string | null;
	/** Nothing is ordered from them at the moment. */
	paused: boolean;
	note: string;
	people: Person[];
	papers: Paper[];
	deliveries: Delivery[];
	said: Said[];
};

export const GOODS = [
	'Boards',
	'Battens',
	'Veneer',
	'Panels',
	'Fittings',
	'Screws',
	'Glass',
	'Finishes and glue',
	'Fabric',
	'Tools',
	'Sharpening',
	'Transport'
];
export const PAPERS = ['Price list', 'Contract', 'Certificate', 'Invoice', 'Other'];
export const COUNTRIES = ['United Kingdom', 'Ireland', 'Norway', 'Denmark', 'Germany', 'Austria'];

const NAMES = [
	...SUPPLIERS,
	'Blade and Grind',
	'Northern Haulage',
	'Moss Upholstery',
	'The Cooperative Sawmill of the Upper Valley and its Surrounding Villages',
	'Old Mill Reclaimed Timber',
	'Vance Safety Supplies',
	'Hollis Woodturning'
];
/** The materials know a supplier by name. */
export const supplierId = (name: string) => {
	const i = NAMES.indexOf(name);
	return i < 0 ? undefined : String(301 + i);
};

export const isClosed = (s: Supplier, day = dayFromNow(0)) =>
	!!s.closed_from && s.closed_from <= day && (!s.closed_until || day <= s.closed_until);
/** Closed now, or within two weeks. */
export const closesSoon = (s: Supplier) =>
	!isClosed(s) &&
	!!s.closed_from &&
	s.closed_from > dayFromNow(0) &&
	s.closed_from <= dayFromNow(14);

export const isLate = (d: Delivery) => d.took > d.promised;
/** The share that came when they had said, or null when nothing ever came. */
export const onTime = (all: readonly Delivery[]) =>
	all.length ? all.filter((d) => !isLate(d)).length / all.length : null;
/** The one in the middle, which a single very late one does not move. */
export function usualDays(all: readonly Delivery[]): number | null {
	if (!all.length) return null;
	return all.map((d) => d.took).sort((a, b) => a - b)[Math.floor(all.length / 2)];
}
export function boughtThisYear(s: Supplier) {
	const year = dayFromNow(0).slice(0, 4);
	return s.deliveries
		.filter((d) => d.arrived.startsWith(year))
		.reduce((sum, d) => sum + d.cost_cents, 0);
}

export const blankSupplier = (): Supplier => ({
	id: '',
	name: '',
	sells: [],
	number: '',
	phone: '',
	email: '',
	web: '',
	street: '',
	postcode: '',
	town: '',
	country: 'United Kingdom',
	pay_within: null,
	least_cents: null,
	closed_from: null,
	closed_until: null,
	paused: false,
	note: '',
	people: [],
	papers: [],
	deliveries: [],
	said: []
});

// ── the ones it starts with ────────────────────────────────────────────────
const SELLS = [
	['Boards', 'Battens', 'Panels'],
	['Boards', 'Battens', 'Veneer', 'Panels'],
	['Boards', 'Veneer', 'Panels', 'Fittings', 'Glass', 'Finishes and glue'],
	['Fittings', 'Screws', 'Finishes and glue'],
	['Glass', 'Finishes and glue'],
	['Sharpening', 'Tools'],
	['Transport'],
	['Fabric'],
	['Boards', 'Battens'],
	['Boards'],
	[],
	['Fittings']
];
const TOWNS: [town: string, postcode: string, country: string][] = [
	['Harrogate', 'HG1 4QT', 'United Kingdom'],
	['Bergen', '5003', 'Norway'],
	['York', 'YO1 7HU', 'United Kingdom'],
	['Hamburg', '20457', 'Germany'],
	['Leeds', 'LS2 8JS', 'United Kingdom'],
	['Bradford', 'BD1 3AA', 'United Kingdom'],
	['Hull', 'HU1 2AA', 'United Kingdom'],
	['Galway', 'H91 E2R', 'Ireland'],
	['Skipton', 'BD23 1JD', 'United Kingdom'],
	['Whitby', 'YO21 3PU', 'United Kingdom'],
	['', '', 'United Kingdom'],
	['Aarhus', '8000', 'Denmark']
];
const FIRST = ['Nora', 'Henrik', 'Grace', 'Emil', 'Leila', 'Oscar', 'Wanda', 'Padraig', 'Theo'];
const LAST = ['Elm', 'Olsen', 'Ravensworth', 'Karsten', 'Pike', 'Doyle', 'Hart', 'Moss', 'Birkett'];
const JOBS = ['Sales', 'Accounts', 'Warehouse and deliveries', 'Owner'];
const TALKED = [
	'They hold the price until the end of March if we order twice before then.',
	'Two boards of the last delivery were cracked. They send new ones with the next lorry and take the old ones back, so please keep them in the yard and do not cut anything from them.',
	'Deliveries only before noon from now on.',
	'Asked for samples of the new veneers.'
];
const slug = (name: string) =>
	name
		.toLowerCase()
		.replace(/[^a-z]+/g, '-')
		.split('-')
		.slice(0, 3)
		.join('-');
const at = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

function make(name: string, i: number): Supplier {
	const [town, postcode, country] = TOWNS[i];
	const site = `${slug(name)}.example`;
	const known = i !== 10;
	const buys = i < 9;
	const usual = [6, 9, 11, 4, 7, 3, 2, 14, 8][i] ?? 5;
	return {
		...blankSupplier(),
		id: String(301 + i),
		name,
		sells: SELLS[i],
		number: buys ? `W ${4410 + i * 37}` : '',
		phone: known ? `+44 20 7946 0${120 + i * 11}` : '',
		email: known ? `orders@${site}` : '',
		web: known && i % 4 !== 3 ? site : '',
		street: known ? `${3 + i * 7} ${['Mill Lane', 'Dock Road', 'Station Street'][i % 3]}` : '',
		postcode,
		town,
		country,
		pay_within: buys ? [14, 30, 30, 10][i % 4] : null,
		least_cents: i % 3 === 0 && buys ? 25000 : null,
		closed_from: i === 1 ? dayFromNow(-4) : i === 4 ? dayFromNow(9) : null,
		closed_until: i === 1 ? dayFromNow(7) : i === 4 ? dayFromNow(16) : null,
		paused: i === 9 || i === 11,
		note: i % 3 === 1 ? 'Ring before noon, nobody answers in the afternoon.' : '',
		people: Array.from({ length: known ? 1 + (i % 4) : 0 }, (_, k) => {
			const first = FIRST[(i + k * 2) % FIRST.length];
			return {
				id: `${i}-${k}`,
				name: `${first} ${LAST[(i + k * k) % LAST.length]}`,
				job: JOBS[k % JOBS.length],
				phone: k === 2 ? '' : `+44 20 7946 0${300 + i * 17 + k}`,
				email: k === 1 ? '' : `${first.toLowerCase()}@${site}`
			};
		}),
		papers: buys
			? [
					{
						name: `Price list, ${slug(name)}.pdf`,
						kind: 'Price list',
						until: dayFromNow(96 - i * 20)
					},
					{ name: 'Delivery terms.pdf', kind: 'Contract', until: null },
					{
						name: 'Certificate for sustainable wood.pdf',
						kind: 'Certificate',
						until: dayFromNow(400)
					}
				]
					.slice(0, 1 + (i % 3))
					.map((p, k) => ({
						...p,
						id: `${i}-${k}`,
						bytes: 300_000 + ((i * 7 + k * 4) % 38) * 100_000,
						added: at(40 + k * 90)
					}))
			: [],
		deliveries: Array.from({ length: buys ? 14 + ((i * 11) % 27) : 0 }, (_, k) => {
			// Mostly around the usual time, now and then much later.
			const took = Math.max(1, usual + (((k * 7 + i) % 11) % 5) - 2 + (k % 9 === 4 ? 6 : 0));
			return {
				id: `${i}-${k}`,
				what: SELLS[i][k % SELLS[i].length],
				arrived: at(3 + k * 13 + (i % 6)),
				took,
				promised: usual + 1,
				cost_cents: 18000 + ((k * 7919 + i * 1231) % 164) * 1000
			};
		}),
		said: TALKED.slice(0, i % 5).map((text, k) => ({
			id: `${i}-${k}`,
			at: at(5 + k * 33 + i),
			who: ['Rosa Lind', 'Ivo Brandt', 'Mei Tan'][(i + k) % 3],
			text
		}))
	};
}

export const seedSuppliers = (): Supplier[] => NAMES.map(make);
