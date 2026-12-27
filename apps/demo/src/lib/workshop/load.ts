/** Who has how much to do in which week, from what is left of the orders. */
import { weekHours } from './house.svelte';
import { PEOPLE, isDone, isLate, type Order } from './orders';

export const WEEKS = 8;
const DAY = 86_400_000;

/** Weeks somebody is away, counted from the first. */
const AWAY: Record<string, number[]> = { 'Mei Tan': [2], 'Jonas Weber': [4, 5] };
export const isAway = (who: string, week: number) => !!AWAY[who]?.includes(week);

const iso = (d: Date) =>
	[d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
/** The Mondays the weeks begin with. At a weekend the coming one is the first. */
export function mondays(count = WEEKS): string[] {
	const today = new Date();
	const since = (today.getDay() + 6) % 7;
	return Array.from({ length: count }, (_, i) => {
		const d = new Date(today);
		d.setDate(d.getDate() - since + (since > 4 ? 7 : 0) + i * 7);
		return iso(d);
	});
}

export const leftOf = (o: Order) => (isDone(o) ? 0 : Math.max(0, o.planned - o.hours));

export type Part = { order: Order; who: string; week: number; hours: number };

/** What is left of each order in equal parts: to those who work on it, over the weeks
 *  until it is due. What is late falls into the first. */
export function partsOf(orders: readonly Order[]): Part[] {
	const first = new Date(`${mondays(1)[0]}T00:00`).getTime();
	return orders.flatMap((order) => {
		const left = leftOf(order);
		if (!left || !order.due || !order.people.length) return [];
		const last = Math.max(
			0,
			Math.floor((new Date(`${order.due}T12:00`).getTime() - first) / DAY / 7)
		);
		const all = Array.from({ length: last + 1 }, (_, i) => i);
		return order.people.flatMap((who) => {
			const here = all.filter((w) => !isAway(who, w));
			const weeks = here.length ? here : all;
			const hours = left / order.people.length / weeks.length;
			return weeks.map((week) => ({ order, who, week, hours }));
		});
	});
}
export const sum = (parts: readonly Part[]) => Math.round(parts.reduce((n, p) => n + p.hours, 0));

/** Everybody by week. `null` for a week away with nothing in it. */
export const hoursOf = (parts: readonly Part[]) =>
	PEOPLE.map((who) =>
		Array.from({ length: WEEKS }, (_, week) => {
			const hours = sum(parts.filter((p) => p.who === who && p.week === week));
			return !hours && isAway(who, week) ? null : hours;
		})
	);
export const roomIn = (week: number) =>
	PEOPLE.filter((who) => !isAway(who, week)).length * weekHours();

/** Why an order is not in any week, if it is not. */
export const missing = (o: Order) =>
	isDone(o) || !leftOf(o)
		? null
		: !o.people.length
			? 'Nobody works on it'
			: !o.due
				? 'It has no date'
				: null;

/** All that is left, by how well it is planned. */
export function standing(orders: readonly Order[]) {
	const of = (which: (o: Order) => boolean) =>
		Math.round(orders.filter(which).reduce((n, o) => n + leftOf(o), 0));
	return {
		late: of((o) => !missing(o) && isLate(o)),
		planned: of((o) => !missing(o) && !isLate(o)),
		loose: of((o) => !!missing(o))
	};
}
