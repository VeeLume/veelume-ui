/**
 * What is set for the workshop, and who sits at this device. Unlike the orders it is
 * kept on the device, so a reload shows what was set.
 */
import { storedValue, type Checks, type FieldSpec, type KitError } from '@veelume/ui';
import { wait } from './wait';

export type House = {
	name: string;
	opens: string | null;
	closes: string | null;
	closed_until: string | null;
	/** Hours somebody can work on orders in a week. */
	week_hours: number | null;
	/** For an hour of work. */
	rate_cents: number | null;
	vat: number | null;
	days_to_pay: number | null;
	count_late: boolean;
	count_short: boolean;
};

const usual: House = {
	name: 'Workshop',
	opens: '07:30',
	closes: '16:30',
	closed_until: null,
	week_hours: 35,
	rate_cents: 6450,
	vat: 19,
	days_to_pay: 14,
	count_late: true,
	count_short: true
};

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object';
const kept = storedValue<Partial<House>>('veelume-ui-demo:workshop', {}, isRecord);

export const house = {
	get now(): House {
		return { ...usual, ...kept.value };
	},
	async save(patch: Partial<House>): Promise<void> {
		await wait();
		if (!navigator.onLine) throw { kind: 'offline' } satisfies KitError;
		kept.value = { ...kept.value, ...patch };
	}
};
export const rate = () => house.now.rate_cents ?? 0;
export const weekHours = () => house.now.week_hours ?? 0;

/** Who works here, and as what. */
export const JOBS: Record<string, string> = {
	'Rosa Lind': 'Owner',
	'Ivo Brandt': 'Joiner',
	'Mei Tan': 'Joiner',
	'Jonas Weber': 'Joiner',
	'Samira Haddad': 'Office'
};
export const OWNER = 'Rosa Lind';
export const people = Object.entries(JOBS).map(([value, detail]) => ({
	value,
	label: value,
	detail
}));

const who = storedValue(
	'veelume-ui-demo:workshop-user',
	OWNER,
	(v): v is string => typeof v === 'string' && v in JOBS
);
export const user = {
	get name() {
		return who.value;
	},
	set name(next: string) {
		who.value = next;
	},
	get isOwner() {
		return who.value === OWNER;
	}
};

/** Whether the first start is over. */
export const begun = storedValue(
	'veelume-ui-demo:workshop-begun',
	false,
	(v): v is boolean => typeof v === 'boolean'
);

export const shopFields: FieldSpec<House>[] = [
	{ name: 'name', label: 'Name of the workshop', kind: 'text' },
	{ name: 'opens', label: 'Opens at', kind: 'time', half: true },
	{ name: 'closes', label: 'Closes at', kind: 'time', half: true }
];
export const priceFields: FieldSpec<House>[] = [
	{
		name: 'rate_cents',
		label: 'An hour of work',
		kind: 'number',
		scale: 100,
		format: { style: 'currency', currency: 'EUR' },
		hint: 'Counts for every order without an agreed price.'
	},
	{ name: 'vat', label: 'VAT', kind: 'number', unit: '%', half: true },
	{ name: 'days_to_pay', label: 'Time to pay', kind: 'number', unit: 'days', half: true }
];
export const houseChecks: Checks<House> = {
	name: (v) => (v.trim() ? null : 'The workshop needs a name'),
	closes: (v, h) => (v && h.opens && v <= h.opens ? 'Later than it opens' : null),
	week_hours: (v) => (v != null && v > 0 && v <= 60 ? null : 'Enter 1 to 60 hours'),
	rate_cents: (v) => (v != null && v > 0 ? null : 'Enter an amount above 0'),
	vat: (v) => (v != null && v >= 0 && v <= 30 ? null : 'Enter 0 to 30 %'),
	days_to_pay: (v) => (v != null && v >= 0 ? null : 'Enter 0 days or more')
};
