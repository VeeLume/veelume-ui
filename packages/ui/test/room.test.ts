import assert from 'node:assert/strict';
import { test } from 'node:test';
import { captions } from '../src/shell/room.ts';

const em = (room: string) => parseFloat(room.slice('calc('.length));

test('a long word gets a wider slot than a short one', () => {
	const [long, short] = captions(['Bestellungen', 'Mehr']).room;
	assert.ok(em(long) > em(short));
	// Semibold, it takes 5.9 em in Roboto.
	assert.ok(em(long) >= 6);
});

test('the text only shrinks to what all the words need together', () => {
	const labels = ['Bestellungen', 'Kalender', 'Übersicht', 'Finanzen', 'Mehr'];
	const { size, room } = captions(labels);
	const all = room.reduce((sum, r) => sum + em(r), 0);
	assert.equal(
		size,
		`min(var(--type-caption), (100cqi - ${(labels.length + 1) * 8}px) / ${all.toFixed(1)})`
	);
	// A phone 360 px wide shows them in full size, 13 px.
	assert.ok((360 - (labels.length + 1) * 8) / all >= 13);
});
