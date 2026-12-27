import assert from 'node:assert/strict';
import { test } from 'node:test';
import { englishLabels, germanLabels } from '../src/context/labels.ts';
import { defineShortcuts, kitKeys } from '../src/keys/index.ts';
import { clashes, isPress, readKeys, refusal, spell, writeKeys } from '../src/keys/types.ts';

const press = (key: string, more: Partial<KeyboardEvent> = {}) =>
	({
		key,
		code: '',
		ctrlKey: false,
		metaKey: false,
		altKey: false,
		shiftKey: false,
		...more
	}) as KeyboardEvent;

test('a shortcut is read whatever the order of its modifiers', () => {
	assert.equal(spell(readKeys('Shift+Ctrl+f')), 'Control+Shift+F');
	assert.equal(spell(readKeys('Ctrl+K'), true), 'Meta+K');
	assert.throws(() => readKeys('Strg+K'));
});

test('a press is the shortcut only with exactly its modifiers', () => {
	const k = readKeys('Ctrl+K');
	assert.ok(isPress(press('k', { ctrlKey: true }), k));
	assert.ok(!isPress(press('k'), k));
	assert.ok(!isPress(press('K', { ctrlKey: true, shiftKey: true }), k));
	assert.ok(!isPress(press('k', { ctrlKey: true, altKey: true }), k));
	assert.ok(isPress(press('k', { metaKey: true }), k, true));
	assert.ok(!isPress(press('k', { ctrlKey: true }), k, true));
});

test('a sign may need Shift on one keyboard and not on another', () => {
	const slash = readKeys('Ctrl+/');
	assert.ok(isPress(press('/', { ctrlKey: true }), slash));
	assert.ok(isPress(press('/', { ctrlKey: true, shiftKey: true }), slash));
});

test('Option writes another letter on a Mac', () => {
	assert.ok(isPress(press('˜', { altKey: true, code: 'KeyN' }), readKeys('Alt+N'), true));
});

test('refuses what the browser has and what would be typed', () => {
	for (const keys of ['Ctrl+F', 'Ctrl+S', 'Alt+ArrowLeft', 'F5', 'N', 'Enter', 'Ctrl+Alt+E']) {
		assert.ok(refusal(readKeys(keys)), keys);
	}
	for (const keys of ['Alt+N', 'Ctrl+Shift+F', 'Delete', 'F9', 'Ctrl+Enter']) {
		assert.equal(refusal(readKeys(keys)), null, keys);
	}
});

test('the same keys clash in one place, not in two', () => {
	const at = (place?: string) => ({
		keys: 'Alt+N',
		label: () => 'New',
		where: place ? () => place : undefined
	});
	assert.ok(clashes(at('Loans'), at('Loans'), englishLabels));
	assert.ok(!clashes(at('Loans'), at('Orders'), englishLabels));
	assert.ok(clashes(at(), at('Orders'), englishLabels));
});

test('an app cannot take what the kit has', () => {
	assert.throws(
		() => defineShortcuts({ mine: { keys: kitKeys.searchAll.keys, label: () => 'Mine' } }),
		/searchAll/
	);
});

test('keys are written as on the keyboard of the reader', () => {
	assert.deepEqual(writeKeys('Ctrl+Shift+F', englishLabels), ['Ctrl', 'Shift', 'F']);
	assert.deepEqual(writeKeys('Ctrl+Shift+F', germanLabels), ['Strg', 'Umschalt', 'F']);
});
