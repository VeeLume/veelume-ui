import assert from 'node:assert/strict';
import { test } from 'node:test';
import { labelsFor } from '../src/context/labels.ts';
import { kindsOf, sortFiles } from '../src/files/types.ts';
import { createFormat } from '../src/format/index.ts';

const file = (name: string, size = 1000, type = '') => ({ name, size, type });
const names = (files: { name: string }[]) => files.map((f) => f.name);

test('a file is taken by its ending, its group or its type', () => {
	const files = [
		file('Terms.PDF'),
		file('door.jpg', 1000, 'image/jpeg'),
		file('data.bin', 1000, 'application/json'),
		file('setup.exe', 1000, 'application/x-msdownload')
	];
	const { taken, refused } = sortFiles(files, { accept: '.pdf, image/*, application/json' });
	assert.deepEqual(names(taken), ['Terms.PDF', 'door.jpg', 'data.bin']);
	assert.deepEqual(refused, [{ name: 'setup.exe', why: 'kind' }]);
	assert.equal(sortFiles(files, {}).taken.length, 4);
});

test('each refused file has its own reason, and the rest is taken', () => {
	const folder = file('Plans');
	const { taken, refused } = sortFiles(
		[folder, file('scan.pdf', 2001), file('fits.pdf', 2000), file('notes.txt')],
		{ accept: '.pdf', most: 2000 },
		new Set([folder])
	);
	assert.deepEqual(names(taken), ['fits.pdf']);
	assert.deepEqual(
		refused.map((r) => r.why),
		['folder', 'size', 'kind']
	);
});

test('one file at a time takes the first that fits', () => {
	const { taken, refused } = sortFiles([file('a.txt'), file('b.pdf'), file('c.pdf')], {
		accept: '.pdf',
		multiple: false
	});
	assert.deepEqual(names(taken), ['b.pdf']);
	assert.deepEqual(refused, [
		{ name: 'a.txt', why: 'kind' },
		{ name: 'c.pdf', why: 'count' }
	]);
});

test('what is accepted reads as a sentence', () => {
	const labels = labelsFor('en');
	const kinds = kindsOf('.pdf,.PDF,application/json,image/*', (group) =>
		labels.fileGroup({ group })
	);
	assert.deepEqual(kinds, ['PDF', 'JSON', 'images']);
	assert.deepEqual(
		kindsOf(undefined, () => ''),
		[]
	);
	assert.equal(labels.fileLimits({ kinds: 'images', most: '' }), 'Images');
	assert.equal(labels.fileLimits({ kinds: '', most: '20 MB' }), 'Up to 20 MB each');
});

test('sizes take the unit that keeps them short', () => {
	const en = createFormat({ message: 'en-GB', formatting: 'en-GB' }, () => labelsFor('en'));
	const de = createFormat({ message: 'de', formatting: 'de-DE' }, () => labelsFor('de'));
	const plain = (s: string) => s.replace(/\s/g, ' ');
	assert.equal(plain(en.bytes(0)), '0 kB');
	assert.equal(plain(en.bytes(12)), '0.1 kB');
	assert.equal(plain(en.bytes(48_200)), '48.2 kB');
	assert.equal(plain(en.bytes(999_990)), '1 MB');
	assert.equal(plain(de.bytes(1_440_000)), '1,4 MB');
	assert.equal(plain(en.bytes(20_000_000)), '20 MB');
	assert.equal(plain(en.bytes(3_200_000_000)), '3.2 GB');
});
