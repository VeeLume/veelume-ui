/**
 * The workshop's data, behind the kit's collection as an app would have it. What
 * answers is a list in memory with a moment's delay, so a reload starts afresh.
 */
import { goto } from '$app/navigation';
import { createCollection, notify, type Action } from '@veelume/ui';
import { wait } from './wait';
import { STEPS, dayFromNow, isDone, seed, type Order } from './orders';

export const root = '/workshop';

export { wait };
const stored = new Map(seed().map((o) => [o.id, o]));

export const orders = createCollection<Order, string>({
	keyOf: (o) => o.id,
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
			const made: Order = { ...blank(), ...body, id, history: [happened('Order taken')] };
			stored.set(id, made);
			return made;
		}
	}
});

export const blank = (): Order => ({
	id: '',
	title: '',
	customer: '',
	due: null,
	step: 0,
	delivered: null,
	waiting: null,
	waiting_until: null,
	hours: 0,
	planned: 0,
	price_cents: null,
	people: [],
	items: [],
	note: '',
	history: []
});

const happened = (what: string) => ({ at: new Date().toISOString(), what });

async function remove(id: string) {
	await wait();
	stored.delete(id);
	orders.discard(id);
}

export const hold = (o: Order, waiting: string, until: string | null) =>
	orders.save(o.id, {
		waiting,
		waiting_until: until,
		history: [...o.history, happened(`Waiting for ${waiting}`)]
	});
export const goOn = (o: Order) =>
	orders.save(o.id, {
		waiting: null,
		waiting_until: null,
		history: [...o.history, happened('No longer waiting')]
	});

/** The one way forward, or undefined once it is delivered. */
export function nextStep(o: Order): Action | undefined {
	if (isDone(o)) return undefined;
	const { done } = STEPS[o.step];
	const last = o.step === STEPS.length - 1;
	return {
		label: done,
		icon: last ? 'delivery' : 'done',
		disabled: !!o.waiting,
		title: o.waiting ? `Waiting for ${o.waiting}` : undefined,
		guard: {
			undone: `${o.title}: ${done.charAt(0).toLowerCase()}${done.slice(1)}`,
			undo: () =>
				void orders.save(o.id, { step: o.step, delivered: o.delivered, history: o.history })
		},
		onclick: () =>
			orders.save(o.id, {
				step: o.step + 1,
				delivered: last ? dayFromNow(0) : null,
				history: [...o.history, happened(done)]
			})
	};
}

/** The rarer things to do with an order, for its own menu and its row's.
 *  @param open is told to show the order it is given, and null once this one is gone.
 *  @param ask opens the question what it is waiting for. */
export function furtherActions(
	o: Order,
	{ open, ask }: { open: (id: string | null) => void; ask: (o: Order) => void }
): Action[] {
	return [
		...(isDone(o)
			? []
			: [
					o.waiting
						? { label: 'Go on with it', icon: 'start' as const, onclick: () => goOn(o) }
						: { label: 'Put on hold', icon: 'clock' as const, onclick: () => ask(o) }
				]),
		{
			label: 'Order it again',
			icon: 'copy',
			onclick: async () => {
				const { title, customer, planned, price_cents, items, note } = o;
				const made = await orders.create({ title, customer, planned, price_cents, items, note });
				open(made.id);
				notify({
					level: 'success',
					title: `Order ${made.id} begun from ${o.id}`,
					source: 'Orders'
				});
			}
		},
		{
			label: 'Delete',
			icon: 'delete',
			destructive: true,
			guard: {
				ask: `Delete ${o.title}?`,
				because: `Order ${o.id} for ${o.customer} goes with its items and its history.`
			},
			onclick: async () => {
				await remove(o.id);
				open(null);
			}
		}
	];
}

/** Opens an order beside the list, which stays as it is. */
export const orderHref = (id: string, view: string, search: string) =>
	`${root}/orders/${id}${view === 'overview' ? '' : `/${view}`}${search}`;
export const showOrders = (search: string) => goto(`${root}/orders${search}`);
