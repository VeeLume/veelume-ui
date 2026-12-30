import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

// Just enough of a page for the listener on the window.
class FakeElement {
	shown = true;
	matches = () => false;
	checkVisibility() {
		return this.shown;
	}
}
let dialog = false;
const window = new EventTarget();
Object.assign(globalThis, {
	window,
	Element: FakeElement,
	HTMLElement: FakeElement,
	document: {
		querySelector: () => (dialog ? {} : null),
		querySelectorAll: () => [],
		addEventListener() {}
	}
});

const { bindShortcut, installKeys, kitKeys } = await import('../src/keys/index.ts');

function press(key: string, shiftKey = false) {
	const e = new Event('keydown', { cancelable: true });
	window.dispatchEvent(
		Object.assign(e, { key, code: '', ctrlKey: true, metaKey: false, altKey: false, shiftKey })
	);
	return e.defaultPrevented;
}

let went: string[] = [];
const field = new FakeElement();
bindShortcut(
	kitKeys.search,
	() => went.push('field'),
	() => field as unknown as HTMLElement
);
bindShortcut(kitKeys.searchAll, () => went.push('palette'));

beforeEach(() => {
	went = [];
	field.shown = true;
	dialog = false;
});

test('in a browser Ctrl+F stays the browser’s', () => {
	installKeys();
	assert.equal(press('f'), false);
	assert.deepEqual(went, []);
	assert.equal(press('F', true), true);
	assert.deepEqual(went, ['field']);
	assert.equal(kitKeys.search.keys, 'Ctrl+Shift+F');
});

test('in a window of the app’s own Ctrl+F goes to the search field', () => {
	installKeys({ ownWindow: true });
	assert.equal(press('f'), true);
	assert.deepEqual(went, ['field']);
	assert.equal(kitKeys.search.keys, 'Ctrl+F');
});

test('without a search field on the page the palette opens', () => {
	field.shown = false;
	installKeys({ ownWindow: true });
	press('f');
	assert.deepEqual(went, ['palette']);
	installKeys();
	press('F', true);
	assert.deepEqual(went, ['palette', 'palette']);
});

test('behind a dialog nothing answers, and the web view opens no search', () => {
	dialog = true;
	installKeys({ ownWindow: true });
	assert.equal(press('f'), true);
	assert.deepEqual(went, []);
	installKeys();
	assert.equal(press('f'), false);
});
