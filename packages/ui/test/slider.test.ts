import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decimalsOf, shareOf } from '../src/lab/slider.ts';

test('a value has as many decimals as a step', () => {
	assert.deepEqual(
		[1, 10, 0.5, 0.05, 0.005, 0.25, 0, NaN].map(decimalsOf),
		[0, 0, 1, 2, 3, 2, 0, 0]
	);
});

test('the filled part stays between the ends', () => {
	assert.equal(shareOf(5, 0, 10), 0.5);
	assert.equal(shareOf(-5, -10, 0), 0.5);
	assert.equal(shareOf(12, 0, 10), 1);
	assert.equal(shareOf(-1, 0, 10), 0);
	assert.equal(shareOf(1, 1, 1), 0);
	assert.equal(shareOf(NaN, 0, 1), 0);
});
