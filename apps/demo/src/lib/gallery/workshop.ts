/**
 * A small workshop, for the gallery's page frame: enough sections to need More,
 * one with sub pages, and records with one view, with three and with six.
 */
import type { NavGroup, NavItem, Row, ViewItem } from '@veelume/ui';

export const root = '/gallery/frame';

export type Delivery = { date: string; what: string; amount: string; cost: number };
export type Supplier = Row & {
	name: string;
	supplies: string;
	year: number;
	last: string;
	deliveries: Delivery[];
	/** What they are good at, in a word each. */
	known: string[];
	contacts: string[];
};

const MATERIALS = ['Oak boards', 'Ash boards', 'Oak veneer', 'Pine battens', 'Beech dowels'];

const NAMES: [string, string, number, string][] = [
	['Elm Timber', 'Boards and veneer', 18420, '2026-12-16'],
	['Fenner Tools', 'Blades and bits', 2315, '2026-12-12'],
	['Holt Finishes', 'Oil and lacquer', 4870, '2026-12-10'],
	['Karsten Metal', 'Hinges and rails', 6240, '2026-12-04'],
	['Lowry Glass', 'Panels', 3180, '2026-11-27'],
	['Mercer Fabrics', 'Upholstery', 1955, '2026-11-20'],
	['Olsen Boards', 'Plywood', 9730, '2026-11-11'],
	['Pike Hardware', 'Screws and fittings', 1420, '2026-11-03'],
	['Quill Paper', 'Labels', 310, '2026-10-28'],
	['Ravensworth and Daughters Reclaimed Timber', 'Old beams', 7400, '2026-10-14'],
	['Sable Brushes', 'Brushes', 260, '2026-10-02'],
	['Tarn Abrasives', 'Sandpaper', 880, '2026-09-25'],
	['Upton Crates', 'Packaging', 1130, '2026-09-18'],
	['Vale Saws', 'Sharpening', 540, '2026-09-04']
];

export const suppliers: Supplier[] = NAMES.map(([name, supplies, year, last], i) => {
	const key = name.split(' ')[0].toLowerCase();
	return {
		key,
		name,
		title: name,
		subtitle: supplies,
		href: `${root}/stock/suppliers/${key}`,
		supplies,
		year,
		last,
		known:
			i % 4 === 3 ? [] : ['Quick', 'Certified', 'Local', 'Bulk only'].slice(i % 3, (i % 3) + 2),
		contacts: i % 5 === 4 ? [] : ['Rosa Lind', 'Ivo Brandt', 'Mei Tan'].slice(0, (i % 3) + 1),
		deliveries: Array.from({ length: 24 - i }, (_, n) => ({
			date: new Date(Date.UTC(2026, 11, 16 - n * 8)).toISOString().slice(0, 10),
			what: MATERIALS[(n + i) % MATERIALS.length],
			amount: `${20 + ((n * 37 + i * 11) % 280)} m`,
			cost: 180 + ((n * 911 + i * 73) % 2600)
		}))
	};
});

/** Three views for most, and six for the first, which is one more than a phone's
 *  bar holds. */
export function viewsOf(s: Supplier): ViewItem[] {
	const views: ViewItem[] = [
		{ value: 'overview', label: 'Overview', icon: 'info', href: s.href },
		{
			value: 'deliveries',
			label: 'Deliveries',
			icon: 'delivery',
			count: s.deliveries.length,
			href: `${s.href}/deliveries`
		},
		{ value: 'prices', label: 'Prices', icon: 'money', count: 57, href: `${s.href}/prices` }
	];
	if (s.key !== 'elm') return views;
	return [
		...views,
		{ value: 'contacts', label: 'Contacts', icon: 'people', count: 3, href: `${s.href}/contacts` },
		{ value: 'documents', label: 'Documents', icon: 'document', href: `${s.href}/documents` },
		{
			value: 'messages',
			label: 'Messages',
			icon: 'message',
			href: `${s.href}/messages`,
			disabled: true,
			reason: 'No mailbox is connected'
		}
	];
}

export const orders = [
	{ id: '1045', what: 'Benches, set of 12', due: '2027-01-08', done: false },
	{ id: '1044', what: 'Reception desk', due: '2027-01-15', done: false },
	{ id: '1041', what: 'Shelves for a library', due: '2027-02-02', done: false },
	{ id: '1038', what: 'Walnut table', due: '2026-12-11', done: true },
	{ id: '1035', what: 'Window frames', due: '2026-12-01', done: true }
];

const stock = `${root}/stock`;

export const sections: NavItem[] = [
	{ label: 'Overview', icon: 'home', path: root, exact: true },
	{ label: 'Orders', icon: 'tasks', path: `${root}/orders`, badge: () => 2 },
	{
		label: 'Stock',
		icon: 'stock',
		path: `${stock}/materials`,
		owns: [stock],
		pages: [
			{ label: 'Materials', path: `${stock}/materials`, count: () => 214 },
			{ label: 'Suppliers', path: `${stock}/suppliers`, count: () => suppliers.length },
			{ label: 'Price lists', path: `${stock}/prices`, count: () => 6 },
			{ label: 'Deliveries', path: `${stock}/deliveries`, count: () => 12 },
			{ label: 'Stocktake', path: `${stock}/stocktake` }
		]
	},
	{ label: 'Customers', icon: 'company', path: `${root}/customers` },
	{ label: 'Machines', icon: 'tools', path: `${root}/machines` },
	{ label: 'Reports', icon: 'chart', path: `${root}/reports` }
];

export const groups: NavGroup[] = [{ items: sections }];

export const settings: NavItem = {
	label: 'Settings',
	icon: 'settings',
	path: `${root}/settings`
};

/** What the workshop's overview shows. */
export const low = [
	{ key: 'oak', name: 'Oak boards, 24 mm', left: 60, unit: 'm', enough: 200 },
	{ key: 'veneer', name: 'Oak veneer', left: 10, unit: 'm²', enough: 40 },
	{ key: 'pine', name: 'Pine battens', left: 40, unit: 'm', enough: 300 }
];

export const month = {
	revenue: 24310,
	change: 2140,
	open: 17,
	late: 2,
	booked: 312,
	hours: 400
};

/** An order's steps, the same for every order. */
export const steps = ['Drawn', 'Ordered', 'Cut', 'Assembled', 'Finished', 'Delivered'].map(
	(label) => ({ label })
);

/** Prices paid for a square metre, over the year. */
export const prices = [
	{ key: 'pine', name: 'Pine battens', from: 6, to: 11, usual: 8 },
	{ key: 'beech', name: 'Beech dowels', from: 14, to: 38, usual: 19 },
	{ key: 'oak', name: 'Oak boards', from: 42, to: 96, usual: 61 },
	{ key: 'veneer', name: 'Oak veneer', from: 55, to: 240, usual: 130 }
];
