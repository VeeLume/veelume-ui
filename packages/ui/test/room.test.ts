import assert from 'node:assert/strict';
import { test } from 'node:test';
import { captionSize } from '../src/shell/room.ts';

const share = (labels: string[]) => {
	const [, slots, em] = /100cqi \/ (\d+) \/ ([\d.]+)/.exec(captionSize(labels))!;
	return { slots: Number(slots), em: Number(em) };
};

test('the longest word decides for all of them', () => {
	const { slots, em } = share(['Kalender', 'Bestellungen', 'Übersicht', 'Finanzen', 'Mehr']);
	assert.equal(slots, 5);
	// Semibold, it takes 5.9 em in Roboto.
	assert.ok(em >= 5.9);
	// Readable on a phone 360 px wide.
	assert.ok(360 / slots / em >= 12);
});

test('short words keep the usual size', () => {
	const { slots, em } = share(['Home', 'Stock', 'More']);
	assert.ok(360 / slots / em > 13);
});
