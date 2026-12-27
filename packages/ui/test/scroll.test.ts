import assert from 'node:assert/strict';
import { test } from 'node:test';
import { goalOf } from '../src/scroll/index.ts';

test('what is in view does not move', () => {
	assert.equal(goalOf(100, 200, 100, 40), null);
	assert.equal(goalOf(100, 200, 260, 40), null);
	assert.equal(goalOf(100, 200, 99.7, 40), null, 'part of a pixel is no reason');
});

test('nearest moves as little as it takes', () => {
	assert.equal(goalOf(100, 200, 80, 40), 80, 'above: its start at the top');
	assert.equal(goalOf(100, 200, 290, 40), 130, 'below: its end at the bottom');
});

test('what is longer than the view shows the part next to it', () => {
	assert.equal(goalOf(0, 200, 300, 500), 300, 'from above its start comes first');
	assert.equal(goalOf(900, 200, 300, 500), 600, 'from below its end');
	assert.equal(goalOf(400, 200, 300, 500), null, 'and in the middle of it nothing moves');
});

test('an edge or the middle, also when it is in view', () => {
	assert.equal(goalOf(100, 200, 150, 40, 'start'), 150);
	assert.equal(goalOf(100, 200, 150, 40, 'end'), -10);
	assert.equal(goalOf(100, 200, 150, 40, 'center'), 70);
});
