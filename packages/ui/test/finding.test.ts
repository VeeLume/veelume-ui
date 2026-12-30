import assert from 'node:assert/strict';
import { test } from 'node:test';
import { arranged, isReady, type Action } from '../src/actions/types.ts';
import { ranked, type Found } from '../src/palette/types.ts';

const item = (kind: string, label: string, detail?: string): Found => ({
	key: `${kind} ${label}`,
	kind,
	label,
	detail
});
const labels = (groups: ReturnType<typeof ranked>) =>
	groups.map((g) => [g.kind, ...g.items.map((i) => i.label)]);

test('the kind with the best hit comes first', () => {
	const held = [item('Actions', 'New loan'), item('Pages', 'Loans'), item('Pages', 'Home')];
	assert.deepEqual(labels(ranked(held, [], 'loan')), [
		['Pages', 'Loans'],
		['Actions', 'New loan']
	]);
	assert.deepEqual(labels(ranked(held, [], 'new')), [['Actions', 'New loan']]);
});

test('what the app found stays, though the words do not show why', () => {
	assert.deepEqual(labels(ranked([item('Pages', 'Home')], [item('Loans', 'Dune')], '1045')), [
		['Loans', 'Dune']
	]);
});

test('what the app found stays in its order, and its best hit places the kind', () => {
	const found = [item('Ships', 'Drake Cutlass'), item('Ships', 'Cutlass Special')];
	assert.deepEqual(labels(ranked([item('Pages', 'My cutlass')], found, 'cutlass')), [
		['Ships', 'Drake Cutlass', 'Cutlass Special'],
		['Pages', 'My cutlass']
	]);
});

test('the detail and the kind are searched too, and accents do not matter', () => {
	const held = [item('Suppliers', 'Elm Timber', 'Boards'), item('Pages', 'Übersicht')];
	assert.deepEqual(labels(ranked(held, [], 'supp boards')), [['Suppliers', 'Elm Timber']]);
	assert.deepEqual(labels(ranked(held, [], 'ubers')), [['Pages', 'Übersicht']]);
});

test('without a query everything held shows in its order, so many of a kind', () => {
	const held = Array.from({ length: 12 }, (_, i) => item('Pages', `Page ${i}`));
	assert.equal(ranked(held, [], '')[0]?.items.length, 8);
	assert.equal(ranked(held, [], '')[0]?.items[0]?.label, 'Page 0');
});

const action = (label: string, more: object = {}) =>
	({ label, icon: 'copy', onclick() {}, ...more }) as Action;

test('a menu puts what destroys last, and draws all icons or none', () => {
	const actions = [
		action('Delete', { destructive: true, guard: 'own' }),
		action('Copy'),
		action('Move')
	];
	const menu = arranged(actions);
	assert.deepEqual(
		menu.groups.map((g) => g.map((a) => a.label)),
		[['Copy', 'Move'], ['Delete']]
	);
	assert.ok(menu.icons);
	assert.ok(!arranged([...actions, action('Print', { icon: undefined })]).icons);
});

test('an action that is busy, off or empty cannot be used', () => {
	assert.ok(isReady(action('Copy')));
	assert.ok(!isReady(action('Copy', { busy: true })));
	assert.ok(!isReady(action('Copy', { disabled: true })));
	assert.ok(!isReady(action('Copy', { onclick: undefined })));
});
