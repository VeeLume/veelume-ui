/** How an order is filled in, new or later. */
import type { Checks, FieldSpec } from '@veelume/ui';
import { CUSTOMERS, UNITS, workedOut, type Item, type Order } from './orders';

export const orderFields: FieldSpec<Order>[] = [
	{ name: 'title', label: 'What is made', kind: 'text' },
	{
		name: 'customer',
		label: 'Customer',
		kind: 'combobox',
		options: CUSTOMERS.toSorted().map((c) => ({ value: c, label: c }))
	},
	{ name: 'due', label: 'Due', kind: 'date', half: true, optional: true },
	{ name: 'planned', label: 'Planned hours', kind: 'number', unit: 'h', half: true },
	{
		name: 'price_cents',
		label: 'Price',
		kind: 'number',
		scale: 100,
		format: { style: 'currency', currency: 'EUR' },
		calculated: workedOut,
		hint: 'Worked out from the items and the hours, unless you agreed on another.'
	},
	{ name: 'note', label: 'Note', kind: 'textarea', optional: true }
];

export const orderChecks: Checks<Order> = {
	title: (v) => (v.trim() ? null : 'Say what is made'),
	customer: (v) => (v ? null : 'Pick who it is for'),
	planned: (v) => (v != null && v >= 0 ? null : 'Enter 0 hours or more')
};

export const itemFields: FieldSpec<Item>[] = [
	{ name: 'what', label: 'Item', kind: 'text' },
	{ name: 'amount', label: 'Amount', kind: 'number', half: true },
	{
		name: 'unit',
		label: 'Unit',
		kind: 'select',
		half: true,
		options: UNITS.map((u) => ({ value: u, label: u }))
	},
	{
		name: 'price_cents',
		label: 'Price each',
		kind: 'number',
		scale: 100,
		format: { style: 'currency', currency: 'EUR' }
	}
];

export const itemChecks: Checks<Item> = {
	what: (v) => (v.trim() ? null : 'Name the item'),
	amount: (v) => (v != null && v > 0 ? null : 'Enter an amount above 0')
};
