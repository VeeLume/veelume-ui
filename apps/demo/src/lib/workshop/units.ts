import type { Format } from '@veelume/ui';
import { dayFromNow } from './orders';

const ONE: Record<string, string> = { pieces: 'piece', boxes: 'box', days: 'day' };

/** 6 m², 1 piece, 8 pieces. */
export const amountOf = (f: Format, amount: number, unit: string) =>
	f.amount(amount, amount === 1 ? (ONE[unit] ?? unit) : unit);

/** Today, Tomorrow, or its date in words. */
export const dayName = (f: Format, day: string) =>
	day === dayFromNow(0)
		? 'Today'
		: day === dayFromNow(1)
			? 'Tomorrow'
			: f.date(day, { weekday: 'long', day: 'numeric', month: 'long' });

/** A day and a time of the clock as one point in time. */
export const at = (day: string, time: string) => new Date(`${day}T${time}`);
