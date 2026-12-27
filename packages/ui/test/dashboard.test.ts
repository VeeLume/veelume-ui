import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fitting } from '../src/card/types.ts';
import { drawn } from '../src/dashboard/motion.ts';
import {
	arrangementOf,
	cellsOf,
	isArrangement,
	landing,
	moveCard,
	placeToward,
	showCard,
	shownIn,
	sizeAt,
	sizeToward,
	type CardSize,
	type PlacedCard
} from '../src/dashboard/types.ts';

const list = (...cards: [string, CardSize][]): PlacedCard[] =>
	cards.map(([key, size]) => ({ key, size }));
const none = () => [];
const at = (cells: ReturnType<typeof cellsOf>) =>
	cells.map((c) => `${c.column},${c.row} ${c.columns}x${c.rows}`);

test('cards fill the rows in their order and none jumps back into a gap', () => {
	const cards = list(['a', '1x1'], ['b', '1x1'], ['c', '3x1'], ['d', '1x1']);
	assert.deepEqual(at(cellsOf(cards, 'wide', none)), ['0,0 1x1', '1,0 1x1', '0,1 3x1', '3,1 1x1']);
	const tall = list(['a', '1x2'], ['b', '2x1'], ['c', '1x1'], ['d', '3x1']);
	assert.deepEqual(at(cellsOf(tall, 'wide', none)), ['0,0 1x2', '1,0 2x1', '3,0 1x1', '1,1 3x1']);
});

test('a main column and a side column are only sizes', () => {
	const cards = list(['lead', '3x1'], ['facts', '1x2'], ['chart', '3x2'], ['low', '1x1']);
	const cells = at(cellsOf(cards, 'wide', none));
	assert.deepEqual(cells, ['0,0 3x1', '3,0 1x2', '0,1 3x2', '3,2 1x1']);
});

test('a card grows into a gap beside or under it, but only to a size it may have', () => {
	const cards = list(['a', '2x1'], ['b', '1x1'], ['c', '4x1']);
	const sizes = (key: string): CardSize[] => (key === 'b' ? ['1x1', '2x1'] : []);
	assert.equal(at(cellsOf(cards, 'wide', sizes))[1], '2,0 2x1');
	assert.equal(at(cellsOf(cards, 'wide', none))[1], '2,0 1x1');
	const under = list(['a', '1x2'], ['b', '3x1'], ['c', '4x1']);
	const down = (key: string): CardSize[] => (key === 'b' ? ['3x1', '3x2'] : []);
	assert.equal(at(cellsOf(under, 'wide', down))[1], '1,0 3x2');
	// While they are arranged every card has the size it was given.
	assert.equal(at(cellsOf(cards, 'wide', null))[1], '2,0 1x1');
	// Nothing grows past the last row.
	assert.equal(at(cellsOf(list(['b', '3x1']), 'wide', down))[0], '0,0 3x1');
});

test('with less room cards get narrower, and on a phone only the smallest are halves', () => {
	const cards = list(['a', '1x1'], ['b', '1x1'], ['c', '4x2'], ['d', '1x2'], ['e', '1x1']);
	assert.deepEqual(at(cellsOf(cards, 'medium', none)), [
		'0,0 1x1',
		'1,0 1x1',
		'0,1 2x2',
		'0,3 1x2',
		'1,3 1x1'
	]);
	assert.deepEqual(at(cellsOf(cards, 'narrow', none)), [
		'0,0 1x1',
		'1,0 1x1',
		'0,1 2x2',
		'0,3 2x2',
		'0,5 2x1'
	]);
});

test('no two cards ever overlap, in any room', () => {
	const sizes: CardSize[] = ['1x1', '2x1', '1x2', '3x2', '2x2', '4x1', '1x3'];
	for (let seed = 1; seed < 200; seed++) {
		const cards = Array.from({ length: 9 }, (_, i): [string, CardSize] => [
			`${i}`,
			sizes[(seed * (i + 3) * 7 + i * seed) % sizes.length]!
		]);
		for (const room of ['wide', 'medium', 'narrow'] as const) {
			const seen = new Set<string>();
			for (const c of cellsOf(list(...cards), room, () => sizes)) {
				for (let x = c.column; x < c.column + c.columns; x++) {
					for (let y = c.row; y < c.row + c.rows; y++) {
						assert.ok(x < (room === 'wide' ? 4 : 2));
						assert.ok(!seen.has(`${x},${y}`), `${seed} ${room} ${x},${y}`);
						seen.add(`${x},${y}`);
					}
				}
			}
		}
	}
});

test('a stored arrangement survives a new version of the app', () => {
	const cards: { key: string; sizes: CardSize[] }[] = [
		{ key: 'a', sizes: ['1x1', '2x1'] },
		{ key: 'b', sizes: ['2x2'] },
		{ key: 'new', sizes: ['1x1'] },
		{ key: 'extra', sizes: ['1x1'] }
	];
	const usual = list(['a', '1x1'], ['b', '2x2'], ['new', '1x1']);
	const stored: PlacedCard[] = [
		{ key: 'b', size: '4x4' },
		{ key: 'gone', size: '1x1' },
		{ key: 'a', size: '2x1', hidden: true },
		{ key: 'b', size: '2x2' }
	];
	assert.deepEqual(arrangementOf(cards, usual, stored), [
		{ key: 'b', size: '2x2' },
		{ key: 'a', size: '2x1', hidden: true },
		{ key: 'new', size: '1x1' },
		{ key: 'extra', size: '1x1', hidden: true }
	]);
	assert.deepEqual(shownIn(arrangementOf(cards, undefined, null)).length, 4);
	assert.ok(isArrangement(stored));
	assert.ok(!isArrangement([{ key: 'a', size: 'large' }]));
	assert.ok(!isArrangement([null]));
});

test('a card taken off comes back where it was, and moving counts only what is shown', () => {
	const cards = list(['a', '1x1'], ['b', '1x1'], ['c', '1x1']);
	const off = showCard(cards, 'b', false);
	assert.deepEqual(
		shownIn(off).map((p) => p.key),
		['a', 'c']
	);
	assert.deepEqual(showCard(off, 'b', true), cards);
	const moved = moveCard(off, 'a', 1);
	assert.deepEqual(
		shownIn(moved).map((p) => p.key),
		['c', 'a']
	);
	assert.equal(moved.length, 3);
});

test('a dragged card takes the place nearest to where it is held', () => {
	const cards = list(['a', '1x1'], ['b', '1x1'], ['c', '2x1'], ['d', '4x2']);
	const drop = (column: number, row: number) => landing(cards, 'a', 'wide', { column, row });
	assert.equal(drop(0.1, 0.2), 0);
	assert.equal(drop(1.2, 0), 1);
	assert.equal(drop(3.1, 0), 2);
	assert.equal(drop(0, 2.8), 3);
	// Holding still where it landed changes nothing.
	const there = moveCard(cards, 'a', drop(3.1, 0));
	assert.equal(landing(there, 'a', 'wide', { column: 3.1, row: 0 }), 2);
});

test('an unsteady hand between two places or sizes changes nothing', () => {
	const cards = list(['a', '1x1'], ['b', '1x1'], ['c', '1x1']);
	const near = (order: PlacedCard[], column: number) =>
		landing(order, 'a', 'wide', { column, row: 0 });
	assert.equal(near(cards, 0.53), 0);
	assert.equal(near(moveCard(cards, 'a', 1), 0.47), 1);
	const sizes: CardSize[] = ['1x1', '2x1'];
	assert.equal(sizeAt(sizes, '1x1', 'wide', { columns: 1.54, rows: 1 }), '1x1');
	assert.equal(sizeAt(sizes, '2x1', 'wide', { columns: 1.46, rows: 1 }), '2x1');
});

test('arrows lead to the card above or below and to the next size', () => {
	const cells = cellsOf(list(['a', '2x1'], ['b', '2x1'], ['c', '1x1'], ['d', '3x1']), 'wide', none);
	assert.equal(placeToward(cells, 0, 'down'), 2);
	assert.equal(placeToward(cells, 3, 'up'), 0);
	assert.equal(placeToward(cells, 0, 'up'), 0);
	assert.equal(placeToward(cells, 3, 'right'), 3);
	const sizes: CardSize[] = ['1x1', '2x1', '2x2', '4x2'];
	assert.equal(sizeToward(sizes, '1x1', 'right'), '2x1');
	assert.equal(sizeToward(sizes, '2x1', 'down'), '2x2');
	assert.equal(sizeToward(sizes, '2x2', 'right'), '4x2');
	assert.equal(sizeToward(sizes, '4x2', 'right'), '4x2');
});

test('a pulled corner snaps to a size, and equal ones leave it alone', () => {
	const sizes: CardSize[] = ['1x1', '2x1', '4x1', '2x2'];
	assert.equal(sizeAt(sizes, '1x1', 'wide', { columns: 1.7, rows: 1.1 }), '2x1');
	assert.equal(sizeAt(sizes, '1x1', 'wide', { columns: 1.9, rows: 1.8 }), '2x2');
	assert.equal(sizeAt(sizes, '4x1', 'medium', { columns: 2, rows: 1 }), '4x1');
});

test('a list shows as many rows as its card has room for, and always one', () => {
	assert.equal(fitting(240, 37, 36, 9), 5);
	assert.equal(fitting(240, 60, 36, 4), 4);
	// The line under them needs its room only where something is left out.
	assert.equal(fitting(147, 37, 36, 4), 4);
	assert.equal(fitting(147, 37, 36, 4, 20), 3);
	assert.equal(fitting(10, 37, 36, 9), 1);
	assert.equal(fitting(240, 0, 0, 9), 9);
});

test('a card on its way arrives, keeps its speed, and does not mind the frames', () => {
	const go = (from: { at: number; speed: number }, to: number, seconds: number, frames: number) => {
		let now = from;
		for (let i = 0; i < frames; i++) now = drawn(now, to, seconds / frames);
		return now;
	};
	const start = { at: 0, speed: 0 };
	assert.ok(Math.abs(go(start, 300, 0.6, 36).at - 300) < 2);
	assert.ok(Math.abs(go(start, 300, 0.1, 6).at - go(start, 300, 0.1, 17).at) < 1e-6);
	let now = start;
	for (let i = 0; i < 60; i++) {
		const next = drawn(now, 300, 1 / 60);
		assert.ok(next.at >= now.at && next.at <= 300, 'straight there and not past it');
		now = next;
	}
	// A new place on the way bends its movement; nothing starts again from a standstill.
	const mid = go(start, 300, 0.06, 6);
	const on = drawn(mid, 500, 1 / 120);
	assert.ok(on.speed >= mid.speed * 0.9);
});
