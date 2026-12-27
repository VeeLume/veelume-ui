import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nextRow, rowNamed } from '../src/surface/rowKeys.ts';

const list = [['a'], [], ['b'], ['c'], ['d']];
const tiles = [['a', 'b', 'c'], [], ['d', 'e', 'f'], ['g']];

test('up and down go by rows, over headings, and stop at the ends', () => {
	assert.equal(nextRow(list, 'a', 'ArrowDown'), 'b');
	assert.equal(nextRow(list, 'b', 'ArrowUp'), 'a');
	assert.equal(nextRow(list, 'd', 'ArrowDown'), 'd');
	assert.equal(nextRow(list, 'a', 'PageDown'), 'd');
	assert.equal(nextRow(list, 'c', 'Home'), 'a');
	assert.equal(nextRow(list, 'a', 'End'), 'd');
});

test('from nowhere it is the first or the last', () => {
	assert.equal(nextRow(list, null, 'ArrowDown'), 'a');
	assert.equal(nextRow(list, 'gone', 'ArrowUp'), 'd');
	assert.equal(nextRow([], null, 'ArrowDown'), null);
});

test('sideways is for tiles', () => {
	assert.equal(nextRow(list, 'a', 'ArrowRight'), null);
	assert.equal(nextRow(tiles, 'c', 'ArrowRight'), 'd');
	assert.equal(nextRow(tiles, 'a', 'ArrowLeft'), null);
});

test('down in tiles keeps the lane, and a shorter line gives its last', () => {
	assert.equal(nextRow(tiles, 'b', 'ArrowDown'), 'e');
	assert.equal(nextRow(tiles, 'f', 'ArrowDown'), 'g');
	assert.equal(nextRow(tiles, 'e', 'ArrowUp'), 'b');
});

const rows = ['Ash', 'Beech', 'Birch', 'Ähre', 'Box'].map((title) => ({ key: title, title }));

test('a letter goes to the next name with it, and round again', () => {
	assert.equal(rowNamed(rows, 'Ash', 'b'), 'Beech');
	assert.equal(rowNamed(rows, 'Beech', 'b'), 'Birch');
	assert.equal(rowNamed(rows, 'Birch', 'bb'), 'Box');
	assert.equal(rowNamed(rows, 'Box', 'b'), 'Beech');
	assert.equal(rowNamed(rows, 'Beech', 'x'), null);
});

test('more letters are a word, and stay where they fit', () => {
	assert.equal(rowNamed(rows, 'Beech', 'be'), 'Beech');
	assert.equal(rowNamed(rows, 'Beech', 'bi'), 'Birch');
	assert.equal(rowNamed(rows, 'Ash', 'ah'), 'Ähre');
});
