/** The workshop's figures for the charts. Made up, and the same on every load. */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const NAMES =
	'January February March April May June July August September October November December';

export const months = MONTHS.map((label, i) => ({ label, title: NAMES.split(' ')[i] }));
export const sales = {
	thisYear: [18200, 17400, 21900, 24100, 26800, 25200, 27900, 29400, 31200, null, null, null],
	lastYear: [16100, 16900, 19800, 21000, 22300, 24600, 23800, 25100, 26400, 27800, 30900, 34100],
	before: [14200, 14900, 15100, 17800, 19200, 20400, 21600, 20900, 23000, 24100, 26200, 29900]
};
export const weekdays = [
	{ label: 'Mon', title: 'Monday' },
	{ label: 'Tue', title: 'Tuesday' },
	{ label: 'Wed', title: 'Wednesday' },
	{ label: 'Thu', title: 'Thursday' },
	{ label: 'Fri', title: 'Friday' },
	{ label: 'Sat', title: 'Saturday' }
];

/** Even noise that needs no random numbers. */
const wave = (i: number) => Math.sin(i * 1.7) * 0.6 + Math.sin(i * 0.31 + 2) * 0.4;

const day = (i: number) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
/** Every day of a year. The workshop was closed for two weeks in August. */
export const days = Array.from({ length: 365 }, (_, i) => ({
	day: day(i),
	hours: i >= 214 && i < 228 ? null : Math.round((42 + wave(i) * 14 + (i / 365) * 12) * 10) / 10
}));

export const hours = Array.from({ length: 11 }, (_, i) => String(i + 8).padStart(2, '0'));
/** Orders taken by weekday and hour. Closed on Saturday afternoon. */
export const taken = weekdays.map((_, d) =>
	hours.map((_, h) =>
		d === 5 && h > 4
			? null
			: Math.max(
					0,
					Math.round(
						9 + 7 * Math.sin((h / 10) * Math.PI) + wave(d * 11 + h) * 5 - (d === 1 ? 5 : 0)
					)
				)
	)
);

/** How many days each order took. */
export const took = Array.from({ length: 180 }, (_, i) =>
	Math.max(1, Math.round((12 + wave(i) * 9 + (i % 23 === 0 ? 17 : 0)) * 10) / 10)
);
