/** A timber yard's shelf: enough attributes for columns, filters and tiles, and
 *  boards that come in several thicknesses. */
import type { Column, Row, SurfaceDescriptor, Tone } from '@veelume/ui';

export type Wood = Row & {
	code: string;
	sort: string;
	use: string;
	supplier: string;
	/** Per square metre. Missing while nobody has quoted one. */
	price: number | null;
	change: number | null;
	stock: number;
	enough: number;
	delivered: string | null;
	sizes?: Wood[];
};

const SORTS = [
	['Oak', '#b98a55'],
	['Ash', '#d9c6a0'],
	['Beech', '#cf9f78'],
	['Walnut', '#6d4a33'],
	['Larch', '#c47f4d'],
	['Maple', '#e4cfa6'],
	['Cherry', '#a95f3f'],
	['Pine', '#e0b877'],
	['Elm', '#94704a'],
	['Birch', '#e9dcbc']
] as const;
const USES = ['Boards', 'Veneer', 'Battens', 'Dowels'];
const SUPPLIERS = ['Elm Timber', 'Olsen Boards', 'Ravensworth and Daughters', 'Karsten', 'Pike'];

/** A few lines of grain on the wood's own colour. */
const picture = (colour: string, seed: number) => {
	const lines = Array.from({ length: 9 }, (_, i) => {
		const y = 8 + i * 17 + ((seed * (i + 3)) % 9);
		const bend = 10 + ((seed * 7 + i * 5) % 16);
		return `<path d='M0 ${y}C60 ${y - bend} 130 ${y + bend} 200 ${y}' stroke='#0003' fill='none' stroke-width='${1 + (i % 3)}'/>`;
	}).join('');
	return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 150'><rect width='200' height='150' fill='${colour}'/>${lines}</svg>`)}`;
};

export const status = (w: Wood): { label: string; tone: Tone } =>
	w.stock === 0
		? { label: 'Out', tone: 'destructive' }
		: w.stock < w.enough
			? { label: 'Low', tone: 'warning' }
			: { label: 'In stock', tone: 'success' };

function wood(i: number, part?: { of: string; label: string; index: number }): Wood {
	const n = i * 7 + (part?.index ?? 0) * 3;
	const [sort, colour] = SORTS[i % SORTS.length];
	const use = USES[Math.floor(i / SORTS.length) % USES.length];
	const stock = n % 9 === 0 ? 0 : (n * 37) % 420;
	const w: Wood = {
		key: part ? `${part.of}-${part.index}` : `w${i}`,
		title: part ? part.label : `${sort} ${use.toLowerCase()}`,
		subtitle: SUPPLIERS[(i * 3) % SUPPLIERS.length],
		image: i % 6 === 5 ? undefined : picture(colour, i + 2),
		code: String(1000 + i * 10 + (part ? part.index + 1 : 0)),
		sort,
		use,
		supplier: SUPPLIERS[(i * 3) % SUPPLIERS.length],
		price: n % 11 === 4 ? null : 6 + ((n * 131) % 2400) / 10,
		change: n % 11 === 4 ? null : (((n * 53) % 400) - 180) / 1000,
		stock,
		enough: 60 + ((n * 13) % 5) * 40,
		delivered:
			n % 13 === 6
				? null
				: new Date(Date.UTC(2026, 11, 20 - ((n * 5) % 300))).toISOString().slice(0, 10)
	};
	w.badge = status(w);
	w.trailing = `${stock} m²`;
	return w;
}

const SIZES = ['18 mm', '24 mm', '32 mm', '45 mm'];
export const woods: Wood[] = Array.from({ length: 32 }, (_, i) => {
	const w = wood(i);
	const count = [3, 0, 2, 4, 0, 1][i % 6];
	if (!count) return w;
	return {
		...w,
		sizes: SIZES.slice(0, count).map((label, index) =>
			wood(i, { of: w.key, label: `${w.title}, ${label}`, index })
		)
	};
});

/** For what only shows with many: scrolling, and widths that stay. */
export const manyWoods: Wood[] = Array.from({ length: 3000 }, (_, i) => {
	const w = wood(i);
	return { ...w, title: `${w.title}, batch ${i + 1}` };
});

export const columns: Column<Wood>[] = [
	{ id: 'title', label: 'Material', value: (w) => w.title },
	{ id: 'code', label: 'Number', value: (w) => w.code, group: 'About it' },
	{ id: 'supplier', label: 'Supplier', value: (w) => w.supplier, group: 'About it' },
	{
		id: 'status',
		label: 'Status',
		value: (w) => (w.stock === 0 ? 0 : w.stock < w.enough ? 1 : 2),
		badge: status,
		group: 'Stock'
	},
	{
		id: 'stock',
		label: 'Stock',
		value: (w) => w.stock,
		unit: 'm²',
		bar: (w) => w.stock / 420,
		tone: (w) => (w.stock < w.enough ? 'warning' : undefined),
		total: 'sum',
		group: 'Stock'
	},
	{
		id: 'price',
		label: 'Price',
		note: 'per m²',
		value: (w) => w.price,
		kind: 'money',
		group: 'Money'
	},
	{
		id: 'change',
		label: 'Change',
		hint: 'Against the last delivery',
		value: (w) => w.change,
		kind: 'change',
		tone: (w) => (w.change === null ? undefined : w.change > 0.1 ? 'warning' : undefined),
		group: 'Money'
	},
	{
		id: 'worth',
		label: 'Worth',
		value: (w) => (w.price === null ? null : w.price * w.stock),
		kind: 'money',
		digits: 0,
		total: 'sum',
		group: 'Money'
	},
	{
		id: 'delivered',
		label: 'Last delivery',
		value: (w) => w.delivered,
		kind: 'date',
		group: 'Stock',
		off: true
	}
];

const values = (of: (w: Wood) => string) =>
	[...new Set(woods.map(of))].sort().map((v) => ({
		value: v,
		label: v,
		test: (w: Wood) => of(w) === v
	}));

export const shelf = {
	sources: () => woods,
	derive: (ws: Wood[]) => ws,
	searchIn: (w: Wood) => [w.title, w.code, w.supplier],
	columns,
	facets: [
		{ id: 'wood', label: 'Wood', mode: 'many' as const, options: values((w) => w.sort) },
		{ id: 'use', label: 'Cut', mode: 'many' as const, options: values((w) => w.use) },
		{
			id: 'supplier',
			label: 'Supplier',
			mode: 'many' as const,
			options: values((w) => w.supplier)
		},
		{
			id: 'stock',
			label: 'Stock',
			mode: 'one' as const,
			options: [
				{ value: 'out', label: 'Out', test: (w: Wood) => w.stock === 0 },
				{ value: 'low', label: 'Low', test: (w: Wood) => w.stock > 0 && w.stock < w.enough },
				{ value: 'in', label: 'In stock', test: (w: Wood) => w.stock >= w.enough }
			]
		}
	]
} satisfies SurfaceDescriptor<Wood[], Wood>;

export const some = (count: number) => ({ ...shelf, sources: () => woods.slice(0, count) });
