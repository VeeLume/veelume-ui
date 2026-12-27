import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nextAfterRemoval } from '../src/badge/types.ts';
import { cut } from '../src/card/types.ts';
import { placeOn, shareOf, splitUp, stepFills, ticksThatFit } from '../src/measure/types.ts';

const part = (key: string, value: number) => ({ key, label: key, value, tone: 'info' as const });

test('a share stays inside its bar', () => {
	assert.equal(shareOf(3, 4), 0.75);
	assert.equal(shareOf(7, 5), 1);
	assert.equal(shareOf(-2, 5), 0);
	assert.equal(shareOf(3, 0), 0);
	assert.equal(shareOf(NaN, 5), 0);
});

test('parts fill the bar when nothing says how large the whole is', () => {
	const { drawn, rest } = splitUp([part('a', 3), part('b', 0), part('c', 1)]);
	assert.deepEqual(
		drawn.map((d) => [d.part.key, d.share]),
		[
			['a', 0.75],
			['c', 0.25]
		]
	);
	assert.equal(rest, 0);
});

test('parts of a larger whole leave a rest, and of a smaller one never overflow', () => {
	assert.equal(splitUp([part('a', 3)], 12).rest, 9);
	assert.equal(splitUp([part('a', 3)], 12).drawn[0].share, 0.25);
	const over = splitUp([part('a', 9), part('b', 3)], 6);
	assert.equal(over.rest, 0);
	assert.equal(
		over.drawn.reduce((n, d) => n + d.share, 0),
		1
	);
});

test('no parts, nothing drawn', () => {
	assert.deepEqual(splitUp([]), { drawn: [], rest: 0 });
});

test('a place on a plain scale, and past its ends', () => {
	const scale = { min: 100, max: 300 };
	assert.equal(placeOn(scale, 150), 0.25);
	assert.equal(placeOn(scale, 0), 0);
	assert.equal(placeOn(scale, 900), 1);
	assert.equal(placeOn({ min: 5, max: 5 }, 5), 0);
});

test('on a log scale every tenfold is as wide as the last', () => {
	const scale = { min: 1, max: 1000, log: true };
	assert.ok(Math.abs(placeOn(scale, 10) - 1 / 3) < 1e-9);
	assert.ok(Math.abs(placeOn(scale, 100) - 2 / 3) < 1e-9);
	assert.equal(placeOn(scale, 0), 0);
	assert.equal(placeOn({ min: 0, max: 10, log: true }, 5), 0);
});

test('ticks without room are left out, the ends never', () => {
	const scale = { min: 0, max: 100, ticks: [0, 25, 50, 75, 100] };
	assert.deepEqual(ticksThatFit(scale, 400, 56), [0, 25, 50, 75, 100]);
	assert.deepEqual(ticksThatFit(scale, 200, 56), [0, 50, 100].slice(0, 1).concat([50, 100]));
	assert.deepEqual(ticksThatFit(scale, 90, 56), [0, 100]);
	assert.deepEqual(ticksThatFit(scale, 0, 56), [0, 25, 50, 75, 100]);
});

test('steps before the current one are full, the current one as far as it is', () => {
	assert.deepEqual(stepFills(4, 2, 0.5), [1, 1, 0.5, 0]);
	assert.deepEqual(stepFills(3, 3), [1, 1, 1]);
	assert.deepEqual(stepFills(3, -1, 0.5), [0, 0, 0]);
});

test('a short list never hides a single row behind a button', () => {
	assert.equal(cut([1, 2, 3, 4, 5, 6], 5).length, 6);
	assert.equal(cut([1, 2, 3, 4, 5, 6, 7], 5).length, 5);
	assert.equal(cut([], 5).length, 0);
});

test('after a chip goes, the one in its place is next, else the one before', () => {
	assert.equal(nextAfterRemoval(1, 3), 1);
	assert.equal(nextAfterRemoval(3, 3), 2);
	assert.equal(nextAfterRemoval(0, 0), -1);
});
