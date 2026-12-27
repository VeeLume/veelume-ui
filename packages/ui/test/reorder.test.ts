import assert from 'node:assert/strict';
import { test } from 'node:test';
import { labelsFor } from '../src/context/labels.ts';
import { createReorder } from '../src/reorder/index.svelte.ts';
import { inOrder, moved, placeOf, roomFor } from '../src/reorder/types.ts';

test('a row moves to its place in the finished order', () => {
	assert.deepEqual(moved(['a', 'b', 'c', 'd'], 0, 2), ['b', 'c', 'a', 'd']);
	assert.deepEqual(moved(['a', 'b', 'c', 'd'], 3, 0), ['d', 'a', 'b', 'c']);
	assert.deepEqual(moved(['a', 'b'], 1, 1), ['a', 'b']);
});

test('a dragged row passes a neighbour at its middle, whatever their heights', () => {
	const heights = [40, 40, 100, 40];
	assert.equal(placeOf(heights, 0, 0), 0);
	assert.equal(placeOf(heights, 0, 19), 0);
	assert.equal(placeOf(heights, 0, 21), 1);
	assert.equal(placeOf(heights, 0, 89), 1);
	assert.equal(placeOf(heights, 0, 91), 2);
	assert.equal(placeOf(heights, 0, 9000), 3);
	assert.equal(placeOf(heights, 3, -49), 3);
	assert.equal(placeOf(heights, 3, -51), 2);
	assert.equal(placeOf(heights, 3, -9000), 0);
});

test('the rows between make room', () => {
	assert.deepEqual(
		[0, 1, 2, 3].map((i) => roomFor(i, 0, 2, 40)),
		[0, -40, -40, 0]
	);
	assert.deepEqual(
		[0, 1, 2, 3].map((i) => roomFor(i, 3, 1, 40)),
		[0, 40, 40, 0]
	);
});

test('a row the order does not know stays at the end', () => {
	assert.deepEqual(
		inOrder(['a', 'new', 'b'], ['b', 'a'], (r) => r),
		['b', 'a', 'new']
	);
});

// The keys, with as much of a page as they touch.
const down = () =>
	({
		key: 'ArrowDown',
		preventDefault() {},
		currentTarget: { focus() {}, getBoundingClientRect: () => ({}), parentElement: null }
	}) as unknown as KeyboardEvent;
const later = (ms = 0) => new Promise((r) => setTimeout(r, ms));

function list(move: (row: string, to: number) => Promise<unknown>) {
	const heard: string[] = [];
	const order = createReorder<string>({
		labels: () => labelsFor('en'),
		rows: () => ['a', 'b', 'c'],
		key: (r) => r,
		move,
		element: () => null,
		onplaced: (row, place, count) => heard.push(`${row} ${place} ${count}`)
	});
	return { order, heard };
}

test('the menu of a handle offers the places a row can go to', async () => {
	const calls: [string, number][] = [];
	const { order, heard } = list(async (row, to) => calls.push([row, to]));
	const places = order.handle('a').places();
	assert.deepEqual(
		places.map((p) => [p.label, !!p.disabled]),
		[
			['Move up', true],
			['Move down', false],
			['To the start', true],
			['To the end', false]
		]
	);
	places[3]!.onclick!();
	await later();
	assert.deepEqual(calls, [['a', 2]]);
	assert.deepEqual(heard, ['a 3 3']);
});

test('several presses are one move, stored when the handle is left', async () => {
	const calls: [string, number][] = [];
	const { order, heard } = list(async (row, to) => calls.push([row, to]));
	const handle = order.handle('a');
	handle.onkeydown(down());
	await later();
	handle.onkeydown(down());
	await later();
	assert.deepEqual(order.rows, ['b', 'c', 'a']);
	assert.deepEqual(calls, []);
	handle.onblur();
	await later();
	assert.deepEqual(calls, [['a', 2]]);
	assert.deepEqual(heard, ['a 2 3', 'a 3 3']);
	// The app has not answered with its own rows yet: no jumping back.
	assert.deepEqual(order.rows, ['b', 'c', 'a']);
});

test('the last row goes no further', async () => {
	const { order } = list(async () => assert.fail('nothing moved'));
	const handle = order.handle('c');
	handle.onkeydown(down());
	await later();
	handle.onblur();
	await later();
	assert.deepEqual(order.rows, ['a', 'b', 'c']);
});

test('a move that could not be stored goes back and says which row', async () => {
	const { order } = list(async () => {
		throw { kind: 'offline' };
	});
	const handle = order.handle('a');
	handle.onkeydown(down());
	await later();
	handle.onblur();
	await later();
	assert.deepEqual(order.rows, ['a', 'b', 'c']);
	assert.equal(order.failed?.key, 'a');
});
