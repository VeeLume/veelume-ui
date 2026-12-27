/** How a supplier, their people and their documents are filled in. */
import type { Checks, FieldSpec } from '@veelume/ui';
import { COUNTRIES, PAPERS, type Paper, type Person, type Supplier } from './suppliers';

const as = (names: readonly string[]) => names.map((n) => ({ value: n, label: n }));
const email = (v: string) =>
	!v || /^\S+@\S+\.\S+$/.test(v) ? null : 'Write it like name@company.com';

export const supplierFields: FieldSpec<Supplier>[] = [
	{
		name: 'name',
		label: 'Name',
		kind: 'text',
		readonly: (s) => !!s.id,
		hint: 'The materials know them by this name, so it stays.'
	},
	{ name: 'phone', label: 'Phone', kind: 'text', inputType: 'tel', half: true, optional: true },
	{ name: 'email', label: 'Email', kind: 'text', inputType: 'email', half: true, optional: true },
	{ name: 'web', label: 'Website', kind: 'text', inputType: 'url', optional: true },
	{ name: 'street', label: 'Street', kind: 'text', section: 'Address', optional: true },
	{
		name: 'postcode',
		label: 'Postcode',
		kind: 'text',
		section: 'Address',
		half: true,
		optional: true
	},
	{ name: 'town', label: 'Town', kind: 'text', section: 'Address', half: true, optional: true },
	{
		name: 'country',
		label: 'Country',
		kind: 'combobox',
		section: 'Address',
		options: as(COUNTRIES)
	},
	{
		name: 'number',
		label: 'Our number with them',
		kind: 'text',
		section: 'Ordering',
		optional: true
	},
	{
		name: 'pay_within',
		label: 'Pay within',
		kind: 'number',
		unit: 'days',
		section: 'Ordering',
		half: true,
		optional: true
	},
	{
		name: 'least_cents',
		label: 'Smallest order',
		kind: 'number',
		scale: 100,
		format: { style: 'currency', currency: 'EUR' },
		section: 'Ordering',
		half: true,
		optional: true
	},
	{
		name: 'closed_from',
		label: 'Closed from',
		kind: 'date',
		section: 'Holidays',
		half: true,
		optional: true
	},
	{
		name: 'closed_until',
		label: 'Until',
		kind: 'date',
		section: 'Holidays',
		half: true,
		optional: true
	},
	{ name: 'note', label: 'Good to know', kind: 'textarea', optional: true }
];
/** Enough to begin with. The rest can follow. */
export const newSupplierFields = supplierFields
	.filter((f) => !f.section || f.section === 'Address')
	.map((f) => (f.name === 'name' ? { ...f, hint: undefined } : f));

export const supplierChecks: Checks<Supplier> = {
	name: (v) => (v.trim() ? null : 'Enter their name'),
	email,
	pay_within: (v) => (v == null || v >= 0 ? null : 'Enter 0 days or more'),
	closed_until: (v, s) =>
		v && s.closed_from && v < s.closed_from ? 'Pick a day after the first one' : null
};

export const personFields: FieldSpec<Person>[] = [
	{ name: 'name', label: 'Name', kind: 'text' },
	{ name: 'job', label: 'What for', kind: 'text', optional: true },
	{ name: 'phone', label: 'Phone', kind: 'text', inputType: 'tel', optional: true },
	{ name: 'email', label: 'Email', kind: 'text', inputType: 'email', optional: true }
];
export const personChecks: Checks<Person> = {
	name: (v) => (v.trim() ? null : 'Enter a name'),
	email
};

export const paperFields = (size: (p: Paper) => string): FieldSpec<Paper>[] => [
	{ name: 'name', label: 'Document', kind: 'text' },
	{ name: 'kind', label: 'Kind', kind: 'select', options: as(PAPERS), half: true },
	{ name: 'until', label: 'Valid until', kind: 'date', half: true },
	{ name: 'bytes', label: 'Size', kind: 'display', render: size }
];
export const paperChecks: Checks<Paper> = {
	name: (v) => (v.trim() ? null : 'Name the document')
};
