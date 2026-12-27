/** The suppliers behind the kit's collection, and what can be done with one. */
import { createCollection, notify, type Action } from '@veelume/ui';
import { offerOf, type Material } from './stock';
import { isShort, materials, needs, orderMore, sumOf } from './stock.svelte';
import { orders, root, wait } from './store.svelte';
import { blankSupplier, seedSuppliers, type Paper, type Supplier } from './suppliers';

const stored = new Map(seedSuppliers().map((s) => [s.id, s]));

export const suppliers = createCollection<Supplier, string>({
	keyOf: (s) => s.id,
	fetchAll: async () => {
		await wait(500);
		return [...stored.values()];
	},
	write: {
		semantics: 'patch',
		save: async (id, patch) => {
			await wait();
			const next = { ...stored.get(id)!, ...patch };
			stored.set(id, next);
			return next;
		},
		create: async (body) => {
			await wait();
			const id = String(Math.max(...[...stored.keys()].map(Number)) + 1);
			const made: Supplier = { ...blankSupplier(), ...body, id };
			stored.set(id, made);
			return made;
		}
	}
});

export const supplierHref = (id: string | undefined, view = 'overview', search = '') =>
	id && `${root}/suppliers/${id}${view === 'overview' ? '' : `/${view}`}${search}`;

/** What they sell of the things on the shelves. */
export const materialsOf = (s: Supplier) =>
	materials.all.filter((m) => m.offers.some((o) => o.supplier === s.name));
export const comingFrom = (s: Supplier) =>
	materials.all.filter((m) => m.coming?.supplier === s.name);

/** A material that runs out, and how much of it brings it back. */
export type Shortage = { m: Material; amount: number; cost_cents: number };
/** What usually comes from them and has to be ordered. */
export function shortagesOf(s: Supplier): Shortage[] {
	const wanted = needs();
	return materials.all
		.filter((m) => m.supplier === s.name && isShort(m, sumOf(wanted.get(m.name))))
		.map((m) => {
			const offer = offerOf(m);
			const missing = m.enough * 2 + sumOf(wanted.get(m.name)) - m.stock;
			const amount = Math.max(offer.least, Math.ceil(missing));
			return { m, amount, cost_cents: amount * offer.price_cents };
		});
}
export const orderAll = (list: readonly Shortage[]) =>
	Promise.all(list.map(({ m, amount }) => orderMore(m, m.supplier, amount)));

/** Everything the record needs that lives with the orders and the stock. */
export const loadAround = () => Promise.all([orders.prefetch(), materials.prefetch()]);

// ── papers on their way up ─────────────────────────────────────────────────
/** They go on while somebody looks at another page. */
export type Sending = { id: string; supplier: string; name: string; done: number };
let sending = $state<Sending[]>([]);
export const sendingTo = (id: string) => sending.filter((x) => x.supplier === id);

export const PAPER_KINDS = '.pdf,.docx,.xlsx,image/*';
export const LARGEST = 20_000_000;
/** Only pretends: nothing leaves the browser. */
let storing: Promise<unknown> = Promise.resolve();
export async function addPaper(supplier: string, file: File) {
	const id = crypto.randomUUID();
	sending.push({ id, supplier, name: file.name, done: 0 });
	const mine = sending[sending.length - 1];
	while (mine.done < 100) {
		await wait(120);
		mine.done = Math.min(100, mine.done + 6);
	}
	const paper: Paper = {
		id,
		name: file.name,
		kind: 'Other',
		until: null,
		bytes: file.size,
		added: new Date().toISOString()
	};
	// One after the other, or the second of two would store a list without the first.
	storing = storing.then(() =>
		suppliers.save(supplier, { papers: [paper, ...stored.get(supplier)!.papers] })
	);
	await storing;
	sending = sending.filter((x) => x.id !== id);
	notify({ level: 'success', title: `${file.name} added`, source: 'Suppliers' });
}

/** What is due with them, if anything is, and everything else. */
export function supplierActions(
	s: Supplier,
	{ gone, order }: { gone: (id: string) => void; order: (s: Supplier) => void }
): { next?: Action; further: Action[] } {
	const uses = materials.all.some((m) => m.supplier === s.name);
	const reach: Action[] = [
		...(!s.paused && shortagesOf(s).length
			? [{ label: 'Restock', icon: 'stock' as const, onclick: () => order(s) }]
			: []),
		...(s.email
			? [{ label: 'Write an email', icon: 'mail' as const, href: `mailto:${s.email}` }]
			: []),
		...(s.phone ? [{ label: 'Call them', icon: 'phone' as const, href: callHref(s.phone) }] : [])
	];
	const further: Action[] = [
		...reach.slice(1),
		s.paused
			? {
					label: 'Order from them again',
					icon: 'start',
					onclick: () => suppliers.save(s.id, { paused: false })
				}
			: {
					label: 'Stop ordering from them',
					icon: 'stop',
					guard: {
						undone: `Nothing more is ordered from ${s.name}`,
						undo: () => void suppliers.save(s.id, { paused: false })
					},
					onclick: () => suppliers.save(s.id, { paused: true })
				},
		{
			label: 'Delete',
			icon: 'delete',
			destructive: true,
			disabled: uses,
			title: uses ? 'Materials still come from them' : undefined,
			guard: {
				ask: `Delete ${s.name}?`,
				because: 'Their people, documents and notes go with them.'
			},
			onclick: async () => {
				await wait();
				stored.delete(s.id);
				suppliers.discard(s.id);
				gone(s.id);
			}
		}
	];
	return { next: reach[0], further };
}
export const callHref = (phone: string) => `tel:${phone.replace(/\s/g, '')}`;

export const say = (s: Supplier, text: string, who: string) =>
	suppliers.save(s.id, {
		said: [{ id: crypto.randomUUID(), at: new Date().toISOString(), who, text }, ...s.said]
	});
