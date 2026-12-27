import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
	axisOf,
	barWidth,
	bucketsOf,
	labelsThatFit,
	lastValued,
	roundStep,
	runsOf,
	writeTick
} from '../src/chart/types.ts';
import { labelsFor } from '../src/context/labels.ts';
import { createFormat } from '../src/format/index.ts';

const HOUR = 3_600_000;

test('a scale goes between round numbers and always holds zero', () => {
	assert.deepEqual(axisOf([1240, 2680], 4).ticks, [0, 1000, 2000, 3000]);
	assert.deepEqual(axisOf([97, 98], 4).ticks[0], 0);
	assert.deepEqual(axisOf([120, -340, null, 410], 4).ticks, [-400, -200, 0, 200, 400, 600]);
	assert.deepEqual(axisOf([-3, -8], 4).ticks, [-8, -6, -4, -2, 0]);
	for (const top of [0.0031, 0.7, 1, 9.99, 10, 101, 123_456, 8e9]) {
		const { ticks, max } = axisOf([top], 4);
		assert.ok(max >= top, `${top} fits`);
		assert.ok(ticks.length <= 6, `${top} has ${ticks.length} lines`);
	}
});

test('a scale without a value, or with only zeros, still has a height', () => {
	assert.deepEqual(axisOf([], 4).min, 0);
	assert.ok(axisOf([0, 0, null], 4).max > 0);
});

test('what is counted has no halves, what is measured may', () => {
	assert.deepEqual(axisOf([1, 2], 4).ticks, [0, 1, 2]);
	assert.equal(axisOf([1.5, 2], 4).step, 0.5);
	assert.equal(roundStep(2.1, true), 5);
	assert.equal(roundStep(2.1), 2.5);
});

test('time is counted in hours and minutes', () => {
	assert.equal(axisOf([2.2 * HOUR], 3, { kind: 'duration' }).step, HOUR);
	assert.equal(axisOf([50 * 60_000], 4, { kind: 'duration' }).step, 15 * 60_000);
	assert.equal(axisOf([200 * HOUR], 4, { kind: 'duration' }).step, 5 * 24 * HOUR);
});

test('the numbers of a scale are short', () => {
	const format = createFormat({ message: 'en-GB', formatting: 'en-GB' }, () => labelsFor('en-GB'));
	const at = (top: number, unit = {}) => {
		const axis = axisOf([top], 4, unit);
		return writeTick(axis.max, axis, unit, format);
	};
	assert.equal(at(3900, { kind: 'money' }), '€4,000');
	assert.equal(at(3_900_000, { kind: 'money' }), '€4m');
	assert.equal(at(0.04, { kind: 'percent' }), format.percent(0.04, 0));
	assert.equal(at(1.6), '2');
	assert.equal(at(75, { unit: 'kg' }), '80\u00a0kg');
});

test('labels thin out in steps, and a repeated one stands once', () => {
	const months = Array.from({ length: 12 }, (_, i) => String(i));
	assert.equal(labelsThatFit(months, 40, 30).length, 12);
	assert.deepEqual(labelsThatFit(months, 20, 50), [0, 3, 6, 9]);
	const days = ['a', 'a', 'a', 'b', 'b', 'c', 'c', 'c'];
	assert.deepEqual(labelsThatFit(days, 10, 20), [0, 3, 5]);
	assert.deepEqual(labelsThatFit(days, 10, 50), [0, 5]);
	assert.deepEqual(labelsThatFit([], 0, 50), []);
});

test('a line breaks where a value is missing', () => {
	assert.deepEqual(runsOf([1, 2, null, 0, NaN, 5]), [[0, 1], [3], [5]]);
	assert.deepEqual(runsOf([null, null]), []);
	assert.equal(lastValued([{ label: '', values: [1, 2, null] }]), 1);
	assert.equal(lastValued([]), 0);
});

test('a bar is never thicker than reads well', () => {
	assert.equal(barWidth(200), 24);
	assert.equal(barWidth(10), 7);
	assert.equal(barWidth(0.5), 1);
});

test('every value lies in one bucket, the highest too', () => {
	const values = [1, 1.5, 4, 5, 9.9, 10];
	const buckets = bucketsOf(values, 5);
	assert.equal(
		buckets.reduce((n, b) => n + b.count, 0),
		values.length
	);
	for (const b of buckets) {
		assert.equal(b.count, values.filter((v) => v >= b.from && v < b.to).length);
	}
	assert.deepEqual(bucketsOf([]), []);
	assert.deepEqual(bucketsOf([7, 7]), [{ from: 7, to: 8, count: 2, last: 7 }]);
	// Days and pieces are not split, however few there are.
	assert.deepEqual(
		bucketsOf([8, 9, 9, 11], 12).map((b) => [b.from, b.last, b.count]),
		[
			[8, 8, 1],
			[9, 9, 2],
			[10, 10, 0],
			[11, 11, 1]
		]
	);
	assert.equal(bucketsOf([0.5, 1], 4)[0].last, undefined);
	assert.equal(bucketsOf([-3, 3], 6)[0].from, -3);
});
