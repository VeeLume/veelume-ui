import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { englishLabels as labels } from '../src/context/labels.ts';
import { createOffer } from '../src/notify/undo.ts';
import { causeOf, delayed, sampleRows } from '../src/state/types.ts';

function clock() {
	mock.timers.enable({ apis: ['setTimeout', 'Date'] });
	const seen: boolean[] = [];
	return { seen, change: delayed((s) => seen.push(s)), pass: (ms: number) => mock.timers.tick(ms) };
}

test('a short wait shows nothing', (t) => {
	t.after(() => mock.timers.reset());
	const { seen, change, pass } = clock();
	change(true);
	pass(299);
	change(false);
	pass(5000);
	assert.deepEqual(seen, []);
});

test('once shown, it stays for a moment', (t) => {
	t.after(() => mock.timers.reset());
	const { seen, change, pass } = clock();
	change(true);
	pass(300);
	assert.deepEqual(seen, [true]);
	pass(100);
	change(false);
	pass(299);
	assert.deepEqual(seen, [true]);
	pass(1);
	assert.deepEqual(seen, [true, false]);
});

test('waiting again before it is gone keeps it, and stopping ends everything', (t) => {
	t.after(() => mock.timers.reset());
	const { seen, change, pass } = clock();
	change(true);
	pass(300);
	change(false);
	pass(200);
	change(true);
	pass(5000);
	assert.deepEqual(seen, [true]);
	change(false);
	change();
	pass(5000);
	assert.deepEqual(seen, [true]);
});

test('a failure is worded by its kind, and the raw message is a detail', () => {
	assert.equal(
		causeOf({ kind: 'offline', message: 'ECONNREFUSED' }, labels).text,
		'There is no connection'
	);
	assert.equal(
		causeOf({ kind: 'offline', message: 'ECONNREFUSED' }, labels).details,
		'ECONNREFUSED'
	);
	const unknown = causeOf({ kind: 'unknown', cause: null, message: 'x is undefined' }, labels);
	assert.equal(unknown.text, undefined);
	assert.equal(unknown.details, 'x is undefined');
	assert.equal(
		causeOf({ kind: 'blocked-by-policy', reason: 'Online use is off' }, labels).text,
		'Online use is off'
	);
	assert.deepEqual(causeOf(undefined, labels), { icon: 'failed' });
});

test('an offer to undo ends once, one way or the other', () => {
	const calls: string[] = [];
	const make = () =>
		createOffer({ undo: () => calls.push('undo'), done: () => calls.push('done') });
	const taken = make();
	taken.undo();
	taken.close();
	taken.undo();
	assert.deepEqual(calls, ['undo']);
	const left = make();
	left.close();
	left.close();
	left.undo();
	assert.deepEqual(calls, ['undo', 'done']);
});

test('sample rows have only the parts asked for', () => {
	const rows = sampleRows(8, { subtitle: true });
	assert.equal(new Set(rows.map((r) => r.key)).size, 8);
	assert.ok(rows.every((r) => r.title && r.subtitle && !r.trailing && !r.badge));
});
