/** How long the delivered orders took, from the day they were taken. */
import { STEPS, isDone, type Order } from './orders';

const DAY = 86_400_000;
const daysBetween = (a: string, b: string) => (new Date(b).getTime() - new Date(a).getTime()) / DAY;

export type Finished = Order & { delivered: string; days: number };
export const finished = (orders: readonly Order[]): Finished[] =>
	orders
		.filter((o) => isDone(o) && o.delivered && o.history.length)
		.map((o) => ({
			...o,
			delivered: o.delivered!,
			days: Math.max(1, Math.round(daysBetween(o.history[0].at.slice(0, 10), o.delivered!)))
		}));

/** The one in the middle, which a single slow order does not move. */
export function middle(values: readonly number[]): number | null {
	if (!values.length) return null;
	const s = values.toSorted((a, b) => a - b);
	const m = s.length >> 1;
	return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export const share = (all: readonly Finished[], which: (o: Finished) => boolean) =>
	all.length ? all.filter(which).length / all.length : null;
export const inTime = (o: Finished) => !o.due || o.delivered <= o.due;
export const over = (all: readonly Finished[]) => {
	const planned = all.reduce((n, o) => n + o.planned, 0);
	return planned ? all.reduce((n, o) => n + o.hours, 0) / planned - 1 : null;
};

/** The last twelve months, this one last, each with what was delivered in it. */
export function months(all: readonly Finished[]): { month: string; of: Finished[] }[] {
	const now = new Date();
	return Array.from({ length: 12 }, (_, i) => {
		const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
		const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
		return { month, of: all.filter((o) => o.delivered.startsWith(month)) };
	});
}

/** When each step begins and ends in an order that takes as long as most. */
export function stepByStep(all: readonly Finished[]) {
	let from = 0;
	return STEPS.map(({ label }, n) => {
		const took = middle(all.map((o) => daysBetween(o.history[n].at, o.history[n + 1].at))) ?? 0;
		const step = { key: label, label, from, to: from + took };
		from += took;
		return step;
	});
}

/** The quickest, the slowest and the usual, for each thing that was made more than once. */
export function byThing(all: readonly Finished[]) {
	return [...Map.groupBy(all, (o) => o.title)]
		.filter(([, of]) => of.length > 1)
		.map(([title, of]) => {
			const days = of.map((o) => o.days);
			return {
				key: title,
				label: title,
				from: Math.min(...days),
				to: Math.max(...days),
				mark: Math.round(middle(days)!)
			};
		})
		.sort((a, b) => b.mark - a.mark);
}
