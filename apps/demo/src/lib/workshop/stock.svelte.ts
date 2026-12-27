/** The materials behind the kit's collection, and what can be done with one. */
import { createCollection, storedValue, type Action } from '@veelume/ui';
import { dayFromNow, isDone, type Order } from './orders';
import { round, seedStock, type Material, type Move } from './stock';
import { orders, root, wait } from './store.svelte';

const stored = new Map(seedStock().map((m) => [m.id, m]));

export const materials = createCollection<Material, string>({
	keyOf: (m) => m.id,
	fetchAll: async () => {
		await wait(700);
		return [...stored.values()];
	},
	write: {
		semantics: 'patch',
		save: async (id, patch) => {
			await wait();
			const next = { ...stored.get(id)!, ...patch };
			stored.set(id, next);
			return next;
		}
	}
});

/** The columns somebody chose, on this device. */
export const chosenColumns = storedValue<string[] | null>(
	'veelume-ui-demo:workshop-stock-columns',
	null,
	(v): v is string[] | null =>
		v === null || (Array.isArray(v) && v.every((id) => typeof id === 'string'))
);

/** An order that waits for a material, and how much of it. */
export type Need = { order: Order; amount: number };

/** By the material's name: what the orders need whose wood is not cut yet. */
export function needs(): Map<string, Need[]> {
	const all = new Map<string, Need[]>();
	for (const order of orders.all) {
		if (isDone(order) || order.step > 1) continue;
		for (const { what, amount } of order.items) {
			const list = all.get(what) ?? [];
			const same = list.find((n) => n.order === order);
			if (same) same.amount += amount ?? 0;
			else list.push({ order, amount: amount ?? 0 });
			all.set(what, list);
		}
	}
	return all;
}
export const sumOf = (list: readonly Need[] = []) =>
	round(list.reduce((sum, n) => sum + n.amount, 0));

/** Somebody has to order it: too little of it, and none on the way. */
export const isShort = (m: Material, needed: number) =>
	!m.coming && (m.stock < m.enough || m.stock < needed);

const moved = (m: Material, move: Omit<Move, 'at'>) => ({
	stock: round(m.stock + move.amount),
	moves: [{ ...move, at: new Date().toISOString() }, ...m.moves]
});

export const take = (m: Material, amount: number, order?: Order) =>
	materials.save(
		m.id,
		moved(m, { amount: -amount, what: order?.title ?? 'Taken out', order: order?.id })
	);
export const count = (m: Material, found: number) =>
	materials.save(m.id, moved(m, { amount: round(found - m.stock), what: 'Counted again' }));
export const orderMore = (m: Material, supplier: string, amount: number) => {
	const days = m.offers.find((o) => o.supplier === supplier)?.days ?? 7;
	return materials.save(m.id, { coming: { amount, supplier, due: dayFromNow(days) } });
};

/** What a dialog is asked to do with a material. */
export type Doing = 'take' | 'order' | 'count';

/** The first is the one that is due. A row's menu shows all of them.
 *  @param ask opens the dialog for what needs an amount. */
export function stockActions(
	m: Material,
	needed: number,
	ask: (m: Material, doing: Doing) => void
): [Action, ...Action[]] {
	const takeOut: Action = {
		label: 'Take out',
		icon: 'remove',
		disabled: m.stock <= 0,
		title: m.stock <= 0 ? 'There is none left' : undefined,
		onclick: () => ask(m, 'take')
	};
	const more: Action = { label: 'Order more', icon: 'add', onclick: () => ask(m, 'order') };
	const again: Action = { label: 'Count again', icon: 'edit', onclick: () => ask(m, 'count') };
	if (!m.coming) return isShort(m, needed) ? [more, takeOut, again] : [takeOut, more, again];

	const { coming, stock, moves } = m;
	return [
		{
			label: 'It has arrived',
			icon: 'delivery',
			guard: {
				undone: `${m.name}: delivery put on the shelf`,
				undo: () => void materials.save(m.id, { coming, stock, moves })
			},
			onclick: () =>
				materials.save(m.id, {
					...moved(m, { amount: coming.amount, what: `Delivery from ${coming.supplier}` }),
					coming: null
				})
		},
		takeOut,
		again,
		{
			label: 'Cancel the delivery',
			icon: 'delete',
			destructive: true,
			guard: {
				ask: `Cancel the delivery of ${m.name}?`,
				because: `${coming.supplier} is told, and nothing is on the way any more.`
			},
			onclick: () => materials.save(m.id, { coming: null })
		}
	];
}

export const stockHref = (id: string, view: string, search: string) =>
	`${root}/stock/${id}${view === 'overview' ? '' : `/${view}`}${search}`;
