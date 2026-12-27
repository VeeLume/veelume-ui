import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { englishLabels as labels } from '../src/context/labels.ts';
import { recordFormActions } from '../src/form/actions.ts';
import { changedMeanwhile, problemsOf, same } from '../src/form/draft.ts';
import { createLookup } from '../src/form/lookup.svelte.ts';
import { editNumber, readNumber, showNumber } from '../src/form/number.ts';
import { grouped, holds, matching } from '../src/form/options.ts';
import { createRecordForm, type RecordFormIO } from '../src/form/recordForm.svelte.ts';
import { joinForms } from '../src/form/together.ts';

type Order = { name: string; amount: number | null; tags: string[] };
const order = (): Order => ({ name: 'Ada', amount: 5, tags: ['a'] });

const kept = new Map<string, string>();
beforeEach(() => kept.clear());
Object.defineProperty(globalThis, 'localStorage', {
	value: {
		getItem: (k: string) => kept.get(k) ?? null,
		setItem: (k: string, v: string) => void kept.set(k, v),
		removeItem: (k: string) => void kept.delete(k)
	}
});

/** A backend with one record, that can be told to refuse. */
function backend(io: Partial<RecordFormIO<Order>> = {}) {
	const at = {
		stored: order(),
		sent: [] as Partial<Order>[],
		refuse: null as unknown,
		hold: null as Promise<void> | null
	};
	const form = createRecordForm<Order>({
		record: () => at.stored,
		save: async (patch) => {
			at.sent.push(patch);
			await at.hold;
			if (at.refuse) throw at.refuse;
			at.stored = { ...at.stored, ...patch };
		},
		...io
	});
	return { at, form };
}
const gate = () => {
	let open = () => {};
	const hold = new Promise<void>((r) => (open = r));
	return { hold, open };
};
const settled = () => new Promise((r) => setTimeout(r, 0));

// ── together ─────────────────────────────────────────────────────────────────

test('together sends only what changed, in one go', async () => {
	const { at, form } = backend();
	form.set('name', 'Grace');
	form.set('amount', 7);
	form.leave('name');
	assert.equal(at.sent.length, 0);
	assert.equal(form.count, 2);
	assert.equal(await form.submit(), true);
	assert.deepEqual(at.sent, [{ name: 'Grace', amount: 7 }]);
	assert.equal(form.dirty, false);
	assert.equal(form.saved, true);
});

test('a value set back to what is stored is no change', () => {
	const { form } = backend();
	form.set('name', 'Grace');
	form.set('name', 'Ada');
	form.set('tags', ['a']);
	assert.equal(form.dirty, false);
});

test('what is typed while a save runs stays a change', async () => {
	const { at, form } = backend();
	const { hold, open } = gate();
	at.hold = hold;
	form.set('name', 'Grace');
	const saving = form.submit();
	form.set('name', 'Grace H');
	open();
	await saving;
	assert.equal(form.value.name, 'Grace H');
	assert.deepEqual(form.undecided, []);
	assert.equal(form.count, 1);
	assert.equal(form.saved, false);
});

test('a refused save keeps the draft and says why', async () => {
	const { at, form } = backend();
	at.refuse = { kind: 'offline' };
	form.set('name', 'Grace');
	assert.equal(await form.submit(), false);
	assert.equal(form.error?.kind, 'offline');
	assert.equal(form.value.name, 'Grace');
	form.set('name', 'Grace H');
	assert.equal(form.error, null);
});

test('checks run on leaving and on save, and clear while typing', async () => {
	const { at, form } = backend({
		checks: {
			name: (v) => (v ? null : 'A name is needed'),
			amount: (v) => (v != null && v < 0 ? 'Not below 0' : null)
		}
	});
	form.leave('name');
	form.set('name', '');
	assert.deepEqual(form.problems, {});
	form.leave('name');
	assert.deepEqual(form.problems, { name: 'A name is needed' });
	form.set('name', 'G');
	assert.deepEqual(form.problems, {});
	form.set('amount', -1);
	assert.equal(await form.submit(), false);
	assert.equal(form.refusals, 1);
	assert.equal(at.sent.length, 0);
});

test('a server says what is wrong at the field', async () => {
	const { at, form } = backend();
	at.refuse = { kind: 'validation', fields: { name: 'Taken' } };
	form.set('name', 'Grace');
	await form.submit();
	assert.deepEqual(form.problems, { name: 'Taken' });
	at.refuse = null;
	assert.equal(await form.submit(), true);
});

test('text that is no number holds back the save and is a change', async () => {
	const { at, form } = backend();
	form.cannotRead('amount', 'No number');
	assert.equal(form.dirty, true);
	assert.equal(await form.submit(), false);
	assert.equal(at.sent.length, 0);
	form.reset();
	assert.equal(form.dirty, false);
});

test('someone else was faster: the save waits for an answer', async () => {
	const { at, form } = backend();
	form.set('name', 'Grace');
	form.set('amount', 7);
	at.refuse = {
		kind: 'write-diverged',
		requested: {},
		returned: { name: 'Eve', amount: 9 },
		diverged: ['name', 'amount']
	};
	await form.submit();
	at.refuse = null;
	assert.deepEqual([...form.undecided].sort(), ['amount', 'name']);
	assert.equal(form.theirs('name'), 'Eve');
	assert.equal(await form.submit(), false);
	form.keepMine('name');
	form.useTheirs('amount');
	assert.equal(form.error, null);
	assert.equal(await form.submit(), true);
	assert.deepEqual(at.sent.at(-1), { name: 'Grace' });
});

// ── as you go ────────────────────────────────────────────────────────────────

test('as you go stores each field when it is left', async () => {
	const { at, form } = backend({ saves: 'as-you-go' });
	form.set('name', 'Grace');
	assert.equal(at.sent.length, 0);
	form.leave('name');
	assert.equal(form.mark('name')?.state, 'saving');
	await settled();
	assert.equal(form.mark('name')?.state, 'saved');
	assert.deepEqual(at.sent, [{ name: 'Grace' }]);
	form.leave('name');
	await settled();
	assert.equal(at.sent.length, 1);
});

test('as you go sends one field after another', async () => {
	const { at, form } = backend({ saves: 'as-you-go' });
	const { hold, open } = gate();
	at.hold = hold;
	form.set('name', 'Grace');
	form.leave('name');
	form.set('amount', 7);
	form.leave('amount');
	await settled();
	assert.equal(at.sent.length, 1);
	open();
	await settled();
	assert.equal(at.sent.length, 2);
	assert.deepEqual(at.stored, { name: 'Grace', amount: 7, tags: ['a'] });
});

test('as you go a failure stays at its field until it is tried again', async () => {
	const { at, form } = backend({ saves: 'as-you-go' });
	at.refuse = { kind: 'offline' };
	form.set('name', 'Grace');
	form.leave('name');
	await settled();
	assert.equal(form.mark('name')?.state, 'failed');
	assert.equal(form.value.name, 'Grace');
	assert.equal(form.dirty, true);
	at.refuse = null;
	form.leave('name');
	await settled();
	assert.equal(at.stored.name, 'Grace');
	assert.equal(form.dirty, false);
});

test('as you go a wrong value is not sent, and can be put back', async () => {
	const { at, form } = backend({
		saves: 'as-you-go',
		checks: { name: (v) => (v ? null : 'A name is needed') }
	});
	form.set('name', '');
	form.leave('name');
	await settled();
	assert.equal(at.sent.length, 0);
	form.revert('name');
	assert.deepEqual(form.problems, {});
	assert.equal(form.value.name, 'Ada');
});

test('as you go a value left again while it is stored is stored again', async () => {
	const { at, form } = backend({ saves: 'as-you-go' });
	const { hold, open } = gate();
	at.hold = hold;
	form.set('name', 'Grace');
	form.leave('name');
	form.set('name', 'Grace H');
	form.leave('name');
	open();
	await settled();
	assert.deepEqual(
		at.sent.map((p) => p.name),
		['Grace', 'Grace H']
	);
	assert.equal(form.dirty, false);
});

// ── kept changes ─────────────────────────────────────────────────────────────

test('kept changes are back, and gone once stored', async () => {
	const first = backend({ keep: 'order-1' });
	first.form.set('name', 'Grace');
	const second = backend({ keep: 'order-1' });
	assert.equal(second.form.restored, true);
	assert.equal(second.form.value.name, 'Grace');
	await second.form.submit();
	assert.equal(kept.size, 0);
	assert.equal(backend({ keep: 'order-1' }).form.restored, false);
});

test('kept changes ask when the record moved on meanwhile', () => {
	backend({ keep: 'order-1' }).form.set('name', 'Grace');
	const moved = { ...order(), name: 'Eve' };
	const form = createRecordForm<Order>({
		record: () => moved,
		save: async () => {},
		keep: 'order-1'
	});
	assert.deepEqual(form.undecided, ['name']);
	form.keepMine('name');
	assert.deepEqual(form.undecided, []);
});

test('kept changes that make no sense are ignored', () => {
	kept.set('vk-unsaved:order-1', '{"draft":[1],"known":2}');
	assert.equal(backend({ keep: 'order-1' }).form.restored, false);
});

// ── several forms, one Save ──────────────────────────────────────────────────

test('joined forms save in order and stop at a refusal', async () => {
	const a = backend();
	const b = backend();
	const both = joinForms(() => [a.form, b.form]);
	a.form.set('name', 'Grace');
	b.form.set('name', 'Eve');
	b.form.set('amount', 1);
	assert.equal(both.count, 3);
	a.at.refuse = { kind: 'offline' };
	assert.equal(await both.submit(), false);
	assert.equal(b.at.sent.length, 0);
	a.at.refuse = null;
	assert.equal(await both.submit(), true);
	assert.equal(both.saved, true);
});

test('Save says how many changes are open', async () => {
	const { form } = backend();
	const actions = recordFormActions(form, { labels });
	assert.equal(actions.primary.label, 'Save');
	assert.equal(actions.primary.disabled, true);
	form.set('name', 'Grace');
	assert.equal(actions.primary.label, 'Save 1 change');
	assert.equal(actions.secondary.length, 1);
	await form.submit();
	assert.equal(actions.primary.label, 'Saved');
});

// ── values ───────────────────────────────────────────────────────────────────

test('same compares lists by what is in them', () => {
	assert.equal(same([1, { a: 2 }], [1, { a: 2 }]), true);
	assert.equal(same([1], [2]), false);
	assert.equal(same(null, []), false);
	assert.equal(same(NaN, NaN), true);
});

test('only a value nobody here has seen asks for a decision', () => {
	const unsaved = { draft: { a: 'mine', b: 'agreed' }, known: { a: ['old'], b: ['old'] } };
	assert.deepEqual(changedMeanwhile(unsaved, { a: 'old', b: 'agreed' }), {});
	assert.deepEqual(changedMeanwhile(unsaved, { a: 'theirs', b: 'agreed' }), { a: 'theirs' });
	assert.deepEqual(problemsOf(undefined, {}), {});
});

test('numbers are typed as they read, whatever is stored', () => {
	const percent = { format: { style: 'percent', maximumFractionDigits: 2 } } as const;
	assert.equal(editNumber(0.07, 'de-DE', percent), '7');
	assert.equal(readNumber('7,5', 'de-DE', percent), 0.075);
	assert.equal(readNumber('7,5 %', 'de-DE', percent), 0.075);
	assert.equal(editNumber(123456, 'de-DE', { scale: 100 }), '1234,56');
	assert.equal(readNumber('1.234,56', 'de-DE', { scale: 100 }), 123456);
	assert.equal(readNumber('', 'de-DE'), null);
	assert.equal(readNumber('abc', 'de-DE'), undefined);
	assert.equal(showNumber(null, 'de-DE'), '');
});

test('options are found by code first, then by every word typed', () => {
	const options = [
		{ value: '1', label: 'Große Schrauben', group: 'Eisen' },
		{ value: '2', label: 'Nägel 66', code: '12' },
		{ value: '3', label: 'Dübel', code: '6612' }
	];
	const found = (q: string) => matching(options, q).map((o) => o.value);
	const people = [
		{ value: 'ada', label: 'Ada Fischer', group: 'Customers' },
		{ value: 'tomasz', label: 'Tomasz Nowak', group: 'Customers' },
		{ value: 'cut', label: 'Custom Cuts', group: 'Suppliers' }
	];
	const names = (q: string) => matching(people, q).map((o) => o.value);
	assert.deepEqual(names('tom'), ['tomasz', 'cut'], 'the middle of a group is not meant');
	assert.deepEqual(names('custom'), ['cut', 'ada', 'tomasz'], 'its own name before its group');
	assert.deepEqual(names('ada customers'), ['ada']);
	assert.deepEqual(found('66'), ['3', '2']);
	assert.deepEqual(found('schrauben gross'), ['1']);
	assert.deepEqual(found('eisen'), ['1']);
	assert.deepEqual(found(' '), ['1', '2', '3']);
	assert.equal(holds('Crème brûlée', 'brulee creme'), true);
});

test('groups keep their first place, and count down as they are shown', () => {
	const groups = grouped([
		{ value: 'a', label: 'a', group: 'X' },
		{ value: 'b', label: 'b' },
		{ value: 'c', label: 'c', group: 'X' }
	]);
	assert.deepEqual(
		groups.map((g) => [g.name, ...g.items.map((i) => i.option.value + i.index)]),
		[
			['', 'b0'],
			['X', 'a1', 'c2']
		]
	);
});

test('a lookup answers only the latest question', async () => {
	const answers = new Map<string, (found: string[]) => void>();
	const lookup = createLookup<string>((q) => new Promise((r) => answers.set(q, r)), {
		pause: 0,
		from: 2
	});
	lookup.ask('a');
	assert.equal(lookup.state, 'waiting');
	lookup.ask('ab');
	await settled();
	lookup.ask('abc');
	await settled();
	answers.get('abc')?.(['new']);
	answers.get('ab')?.(['old']);
	await settled();
	assert.deepEqual(lookup.hits, ['new']);
	assert.equal(lookup.state, 'found');
	lookup.stop();
	assert.equal(lookup.state, 'waiting');
});
