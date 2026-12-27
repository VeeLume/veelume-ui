import assert from 'node:assert/strict';
import { test } from 'node:test';
import { labelsFor } from '../src/context/labels.ts';
import { createFormat } from '../src/format/index.ts';
import {
	cellOf,
	choosable,
	comparing,
	nextSort,
	readSort,
	shownColumns,
	totalOf,
	tracksOf,
	writeSort,
	type Column
} from '../src/table/types.ts';

type Board = { name: string; price: number | null; share?: number; day?: string };
const columns: Column<Board>[] = [
	{ id: 'name', label: 'Name', value: (b) => b.name },
	{ id: 'price', label: 'Price', value: (b) => b.price, kind: 'money', total: 'sum' },
	{ id: 'share', label: 'Share', value: (b) => b.share, kind: 'percent', group: 'More', off: true },
	{ id: 'day', label: 'Day', value: (b) => b.day, kind: 'date', group: 'More' }
];
const boards: Board[] = [
	{ name: 'Oak 10', price: 12.5 },
	{ name: 'Oak 2', price: null },
	{ name: 'ash', price: 3 }
];
const by = (sort: string) => boards.toSorted(comparing(columns, readSort(sort))).map((b) => b.name);

test('text sorts as people read it, and nothing stands last both ways', () => {
	assert.deepEqual(by('name'), ['ash', 'Oak 2', 'Oak 10']);
	assert.deepEqual(by('price'), ['ash', 'Oak 10', 'Oak 2']);
	assert.deepEqual(by('-price'), ['Oak 10', 'ash', 'Oak 2']);
	assert.equal(comparing(columns, readSort('gone')), undefined);
});

test('a heading goes up, down and back to nothing', () => {
	const press = (sort: string, id: string, more = false) =>
		writeSort(nextSort(readSort(sort), id, more));
	assert.equal(press('', 'price'), 'price');
	assert.equal(press('price', 'price'), '-price');
	assert.equal(press('-price', 'price'), '');
	assert.equal(press('-price', 'name'), 'name');
	assert.equal(press('-price', 'name', true), '-price,name');
	assert.equal(press('-price,name', 'name', true), '-price,-name');
	assert.equal(press('-price,-name', 'price', true), '-name');
});

test('values are written by kind, and a missing one is a dash', () => {
	const labels = labelsFor('en');
	const format = createFormat({ message: 'en', formatting: 'de-DE' }, labels);
	const cell = (i: number, b: Board) => cellOf(columns[i]!, b, format, labels);
	assert.equal(cell(1, boards[0]!).text.replace(/\s/g, ' '), '12,50 €');
	assert.deepEqual(cell(1, boards[1]!), { text: '—', missing: true });
	assert.equal(totalOf(columns[1]!, boards), 15.5);
	assert.equal(totalOf(columns[0]!, boards), undefined);
});

test('the first column stays, the rest keep their declared order', () => {
	const ids = (chosen?: string[]) => shownColumns(columns, chosen).map((c) => c.id);
	assert.deepEqual(ids(), ['name', 'price', 'day']);
	assert.deepEqual(ids(['share', 'price']), ['name', 'price', 'share']);
	assert.deepEqual(
		choosable(columns).map((g) => [g.name, g.columns.length]),
		[
			['', 1],
			['More', 2]
		]
	);
});

test('widths follow the longest text, not the rows on screen', () => {
	const text = (c: Column<Board>, b: Board) => String(c.value(b) ?? '');
	const { columns: tracks, chars } = tracksOf(columns.slice(0, 2), boards, text);
	assert.equal(chars.length, 2);
	assert.match(tracks, /^minmax\(.+fr\) calc\(\d+ch \+ 1rem\)$/);
	const long = [...boards, { name: 'x'.repeat(300), price: 1 }];
	assert.equal(tracksOf(columns, long, text).chars[0], 24);
});
