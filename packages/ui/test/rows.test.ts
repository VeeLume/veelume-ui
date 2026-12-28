import assert from 'node:assert/strict';
import { test } from 'node:test';
import { givesWay, mostFor, widthOf } from '../src/actions/room.ts';
import { englishLabels as labels } from '../src/context/labels.ts';
import type { FieldSpec } from '../src/form/types.ts';
import { written } from '../src/form/written.ts';

type Item = { what: string; cents: number | null; unit: string; dry: boolean; due: string | null };
const item: Item = { what: 'Oak', cents: 6150, unit: 'm', dry: true, due: null };
const kit = { formattingLocale: 'de-DE', labels, format: { date: (d: unknown) => `day ${d}` } };
const read = (field: Partial<FieldSpec<Item>>, record: Partial<Item> = {}) =>
	written({ label: '', ...field } as FieldSpec<Item>, { ...item, ...record }, kit);

test('a value reads as its field would show it', () => {
	const price = { name: 'cents', kind: 'number', scale: 100 } as const;
	assert.equal(read({ ...price, format: { style: 'currency', currency: 'EUR' } }), '61,50\u00a0€');
	assert.equal(read({ name: 'cents', kind: 'number', unit: 'cm' }), '6.150 cm');
	assert.equal(read({ name: 'dry', kind: 'boolean' }), 'Yes');
	assert.equal(read({ name: 'due', kind: 'date' }, { due: '2027-01-08' }), 'day 2027-01-08');
	const options = [{ value: 'm', label: 'metres' }];
	assert.equal(read({ name: 'unit', kind: 'select', options }), 'metres');
	assert.equal(read({ name: 'unit', kind: 'select', options }, { unit: 'l' }), 'l');
});

test('nothing stored reads as what applies meanwhile, or as nothing', () => {
	const price = { name: 'cents', kind: 'number' } as const;
	assert.equal(read(price, { cents: null }), null);
	assert.equal(read({ ...price, inherited: () => 40 }, { cents: null }), '40');
	assert.equal(read({ ...price, calculated: () => 50 }, { cents: null }), '50');
	assert.equal(read({ ...price, calculated: () => 50 }, { cents: 0 }), '0');
});

test('the main action keeps its words, and the others give way together', () => {
	// "Save" and a cross fit a phone's bar.
	assert.equal(givesWay(196, 56, [40], 0), false);
	// "Drawing done" with Edit and More does not.
	assert.equal(givesWay(196, 132, [40], 40), true);
	assert.equal(givesWay(306, 132, [40], 40), false);
	// With nothing beside it there is nothing to fold.
	assert.equal(givesWay(100, 132, [], 40), false);
	assert.equal(mostFor(196, 40), 148);
	assert.equal(mostFor(30, 40), 0);
	// The width before anything is drawn, with the insets that do not grow.
	assert.equal(widthOf('Save', false, 1), 56);
	assert.equal(widthOf('Save', true, 1), 82);
	assert.equal(widthOf('Save', true, 2), 140);
});
