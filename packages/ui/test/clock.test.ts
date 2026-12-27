import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dayHalves, minuteAt, placeAt, pointAt } from '../src/form/clock.ts';

test('every place on the ring reads back as itself', () => {
	for (let i = 0; i < 12; i++) {
		const { x, y } = pointAt(i / 12);
		assert.equal(placeAt(x * 90, y * 90), i);
	}
	for (let m = 0; m < 60; m++) {
		const { x, y } = pointAt(m / 60);
		assert.equal(minuteAt(x, y, 1), m);
	}
});

test('just short of the top is the top, not one too many', () => {
	const { x, y } = pointAt(0.995);
	assert.equal(placeAt(x, y), 0);
	assert.equal(minuteAt(x, y, 1), 0);
	assert.equal(minuteAt(x, y, 5), 0);
});

test('a tap snaps to the step', () => {
	const { x, y } = pointAt(32 / 60);
	assert.equal(minuteAt(x, y, 5), 30);
	assert.equal(minuteAt(x, y, 15), 30);
	assert.equal(minuteAt(x, y, 1), 32);
});

test('halves of the day', () => {
	assert.deepEqual(dayHalves('en-US'), ['AM', 'PM']);
});
