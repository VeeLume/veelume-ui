/** When somebody has to be somewhere: measuring, deliveries, talks. */
import type { Checks, FieldSpec } from '@veelume/ui';
import { CUSTOMERS, PEOPLE, dayFromNow, type Order } from './orders';
import { SUPPLIERS } from './stock';

export const KINDS = {
	measuring: { label: 'Measuring', of: (who: string) => `Measuring at ${who}` },
	talk: { label: 'Talk', of: (who: string) => `Talk with ${who}` },
	delivery: { label: 'Delivery', of: (who: string) => `Delivery to ${who}` },
	fitting: { label: 'Fitting', of: (who: string) => `Fitting at ${who}` },
	collecting: { label: 'Collecting', of: (who: string) => `Collecting from ${who}` }
};
export type Kind = keyof typeof KINDS;

export type Appointment = {
	id: string;
	kind: Kind;
	customer: string;
	/** The order it is about. */
	order: string | null;
	place: string;
	day: string;
	/** `HH:MM`, on the same day. */
	from: string;
	until: string;
	people: string[];
	note: string;
	done: boolean;
	/** Called off, but not forgotten. */
	off: boolean;
};

export const titleOf = (a: Pick<Appointment, 'kind' | 'customer'>) => KINDS[a.kind].of(a.customer);
export const isPast = (a: Appointment) => a.day < dayFromNow(0);
/** By day and hour, as they come. */
export const byTime = (a: Appointment, b: Appointment) =>
	`${a.day}${a.from}`.localeCompare(`${b.day}${b.from}`);

const minutesOf = (time: string) => {
	const [h, m] = time.split(':').map(Number);
	return h * 60 + m;
};
export const lengthOf = (a: Pick<Appointment, 'from' | 'until'>) =>
	minutesOf(a.until) - minutesOf(a.from);
/** The time so many minutes later, which stays on the same day. */
export function later(time: string, minutes: number): string {
	const at = Math.min(24 * 60 - 1, minutesOf(time) + minutes);
	return `${String(Math.floor(at / 60)).padStart(2, '0')}:${String(at % 60).padStart(2, '0')}`;
}

export type Clash = { with: Appointment; who: string[] };
/** The others at which somebody of this one has to be at the same time. */
export function clashesOf(a: Appointment, all: readonly Appointment[]): Clash[] {
	if (a.off) return [];
	return all
		.filter(
			(b) => b.id !== a.id && !b.off && b.day === a.day && a.from < b.until && b.from < a.until
		)
		.map((b) => ({ with: b, who: a.people.filter((p) => b.people.includes(p)) }))
		.filter((c) => c.who.length > 0);
}

// ── filling one in ─────────────────────────────────────────────────────────
export const appointmentFields = (open: readonly Order[]): FieldSpec<Appointment>[] => [
	{
		name: 'kind',
		label: 'What is it?',
		kind: 'select',
		options: (Object.keys(KINDS) as Kind[]).map((k) => ({ value: k, label: KINDS[k].label }))
	},
	{
		name: 'customer',
		label: 'With whom?',
		kind: 'combobox',
		options: [
			...CUSTOMERS.toSorted().map((c) => ({ value: c, label: c, group: 'Customers' })),
			...SUPPLIERS.toSorted().map((s) => ({ value: s, label: s, group: 'Suppliers' }))
		]
	},
	{ name: 'day', label: 'Day', kind: 'date' },
	{ name: 'from', label: 'From', kind: 'time', half: true },
	{ name: 'until', label: 'Until', kind: 'time', half: true },
	{ name: 'place', label: 'Place', kind: 'text', optional: true },
	{
		name: 'order',
		label: 'Order',
		kind: 'combobox',
		optional: true,
		options: open.map((o) => ({ value: o.id, code: o.id, label: o.title, detail: o.customer }))
	},
	{ name: 'note', label: 'Note', kind: 'textarea', optional: true }
];
export const appointmentChecks: Checks<Appointment> = {
	customer: (v) => (v ? null : 'Pick who it is with'),
	day: (v) => (v ? null : 'Pick a day'),
	from: (v) => (v ? null : 'Enter when it begins'),
	until: (v, a) =>
		!v ? 'Enter when it ends' : a.from && v <= a.from ? 'Enter a time after the beginning' : null
};
export const blankAppointment = (): Appointment => ({
	id: '',
	kind: 'measuring',
	customer: '',
	order: null,
	place: '',
	day: '',
	from: '',
	until: '',
	people: [],
	note: '',
	done: false,
	off: false
});

// ── the ones it starts with ────────────────────────────────────────────────
/** The day so many working days from today. */
function workday(n: number): string {
	const step = n < 0 ? -1 : 1;
	let left = Math.abs(n);
	for (let i = 0; ; i += step) {
		const d = new Date();
		d.setDate(d.getDate() + i);
		if (d.getDay() % 6 !== 0 && left-- === 0) return dayFromNow(i);
	}
}
const TIMES: [string, string][] = [
	['08:00', '09:30'],
	['13:00', '16:30'],
	['10:15', '11:00'],
	['09:00', '12:00'],
	['14:30', '15:15']
];
const PLACES = [
	'12 Harbour Street, second floor',
	'',
	'The yard behind the theatre, through the green gate',
	'8 Mill Lane',
	'Here in the workshop'
];
const ORDER: Kind[] = ['measuring', 'delivery', 'talk', 'fitting', 'collecting'];

export function seedAppointments(orders: readonly Order[]): Appointment[] {
	const open = orders.slice(0, 34);
	return Array.from({ length: 48 }, (_, n) => {
		const kind = ORDER[(n * 3) % ORDER.length];
		const about = kind === 'collecting' ? undefined : open[(n * 7) % open.length];
		const day = workday(Math.floor((n - 18) / 2));
		// Now and then somebody is needed twice at the same time.
		const who = n % 10 === 5 ? n - 1 : n;
		const [from, until] = TIMES[(n * 2) % TIMES.length];
		return {
			...blankAppointment(),
			id: String(501 + n),
			kind,
			customer: about?.customer ?? SUPPLIERS[n % SUPPLIERS.length],
			order: about?.id ?? null,
			place: PLACES[n % PLACES.length],
			day,
			from,
			until,
			people: n % 9 === 2 ? [] : PEOPLE.slice(who % 3, (who % 3) + 1 + (n % 2)),
			note: n % 5 === 1 ? 'Ring the caretaker first, the gate is locked.' : '',
			done: day < dayFromNow(0),
			off: n % 13 === 5
		};
	});
}
