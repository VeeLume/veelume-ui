import assert from 'node:assert/strict';
import { test } from 'node:test';
import { currentView, splitViews } from '../src/page/types.ts';
import { activeNav, isLit, navPaths, splitBottomNav, type NavItem } from '../src/shell/types.ts';

const stock: NavItem = {
	label: 'Stock',
	path: '/stock/materials',
	owns: ['/stock'],
	pages: [
		{ label: 'Materials', path: '/stock/materials' },
		{ label: 'Suppliers', path: '/stock/suppliers' }
	]
};
const items: NavItem[] = [{ label: 'Orders', path: '/orders' }, stock];

const at = (path: string) => {
	const { section, page } = activeNav(path, items);
	return [section?.label ?? null, page?.label ?? null];
};

test('the section and its sub page', () => {
	assert.deepEqual(at('/orders'), ['Orders', null]);
	assert.deepEqual(at('/stock/materials'), ['Stock', 'Materials']);
	assert.deepEqual(at('/stock/suppliers'), ['Stock', 'Suppliers']);
});

test('an open record keeps its sub page', () => {
	assert.deepEqual(at('/stock/suppliers/42/prices'), ['Stock', 'Suppliers']);
});

test('a page of the section that is not listed still belongs to it', () => {
	assert.deepEqual(at('/stock/import'), ['Stock', null]);
});

test('a path that only starts alike is another place', () => {
	assert.deepEqual(at('/orders-archive'), [null, null]);
	assert.deepEqual(at('/'), [null, null]);
});

const letters = (count: number): NavItem[] =>
	['a', 'b', 'c', 'd', 'e', 'f'].slice(0, count).map((x) => ({ label: x, path: `/${x}` }));
const names = (list: NavItem[]) => list.map((i) => i.label).join('');

test('what does not fit is behind More, and lit there', () => {
	const { bar, more } = splitBottomNav([...letters(5), stock]);
	assert.equal(names(bar), 'bcad');
	assert.deepEqual(more, [{ label: 'e', path: '/e' }, stock]);
	assert.ok(more.some((i) => isLit('/stock/suppliers/42', i)));
});

test('five fit without More', () => {
	const { bar, more } = splitBottomNav(letters(5), { hero: false });
	assert.equal(names(bar), 'abcde');
	assert.deepEqual(more, []);
});

test('settings need a More slot even when every section fits', () => {
	const settings: NavItem = { label: 'S', path: '/settings' };
	const three = splitBottomNav(letters(3), { hero: false, extra: [settings] });
	assert.equal(names(three.bar), 'abc');
	assert.equal(names(three.more), 'S');
	const five = splitBottomNav(letters(5), { hero: false, extra: [settings] });
	assert.equal(names(five.bar), 'abcd');
	assert.equal(names(five.more), 'eS');
});

test('an overview at the root of the app is lit only on itself', () => {
	const home: NavItem = { label: 'Overview', path: '/app', exact: true };
	const hub: NavItem = { label: 'Money', path: '/app/orders', owns: ['/app/vouchers'] };
	const lit = (path: string) => [home, hub].filter((i) => isLit(path, i)).map((i) => i.label);
	const rail = (path: string) => activeNav(path, [home, hub]).section?.label ?? null;
	assert.deepEqual(lit('/app'), ['Overview']);
	assert.deepEqual(lit('/app/orders/7'), ['Money']);
	assert.deepEqual(lit('/app/vouchers'), ['Money']);
	assert.equal(rail('/app'), 'Overview');
	assert.equal(rail('/app/vouchers'), 'Money');
	// Settings sits in the rail's foot, so no section is lit there.
	assert.deepEqual(lit('/app/settings'), []);
	assert.equal(rail('/app/settings'), null);
});

const views = [
	{ value: 'overview', label: 'Overview', href: '/s/1' },
	{ value: 'prices', label: 'Prices', href: '/s/1/prices?sort=new' }
];

test('the view the address names', () => {
	assert.equal(currentView(views, undefined, '/s/1'), 'overview');
	assert.equal(currentView(views, undefined, '/s/1/prices'), 'prices');
	assert.equal(currentView(views, 'overview', '/s/1/prices'), 'overview');
	assert.equal(currentView([{ value: 'a', label: 'A' }], undefined, '/x'), 'a');
	assert.equal(currentView([], undefined, '/x'), undefined);
});

test('a phone holds five views, or four and More', () => {
	const n = (count: number) =>
		Array.from({ length: count }, (_, i) => ({ value: `${i}`, label: `${i}` }));
	assert.deepEqual([splitViews(n(5)).bar.length, splitViews(n(5)).more.length], [5, 0]);
	assert.deepEqual([splitViews(n(6)).bar.length, splitViews(n(6)).more.length], [4, 2]);
});
