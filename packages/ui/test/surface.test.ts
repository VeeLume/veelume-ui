import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createExpansion } from '../src/surface/expansion.svelte.ts';
import { createSurface } from '../src/surface/pipeline.svelte.ts';
import { linesOf } from '../src/surface/tree.ts';
import { isGroupHeader, type Row, type SurfaceDescriptor } from '../src/surface/types.ts';

type Wood = Row & { kind: string; price: number; under?: Wood[] };
const wood = (key: string, kind: string, price: number, under?: Wood[]): Wood => ({
	key,
	title: key,
	kind,
	price,
	under
});
const woods = [
	wood('Oak', 'hard', 5, [wood('Oak planed', 'hard', 9), wood('Oak rough', 'raw', 4)]),
	wood('Ásh', 'hard', 3),
	wood('Pine', 'soft', 1, [wood('Pine rough', 'raw', 2)])
];

function surface(values: Record<string, string | string[]>, more = {}) {
	const expansion = createExpansion();
	const s = createSurface<Wood[], Wood>(
		() =>
			({
				sources: () => woods,
				derive: (w) => w,
				searchIn: (r) => [r.title, r.kind],
				facets: [
					{
						id: 'kind',
						label: 'Kind',
						mode: 'many',
						options: ['hard', 'soft', 'raw'].map((k) => ({
							value: k,
							label: k,
							test: (r: Wood) => r.kind === k
						}))
					},
					{
						id: 'cheap',
						label: 'Cheap',
						mode: 'many',
						options: [{ value: 'yes', label: 'Yes', test: (r: Wood) => r.price < 4 }]
					}
				],
				columns: [
					{ id: 'title', label: 'Wood', value: (r) => r.title },
					{ id: 'price', label: 'Price', value: (r) => r.price }
				],
				...more
			}) satisfies SurfaceDescriptor<Wood[], Wood>,
		() => ({
			values,
			set() {},
			toggle() {},
			reset() {},
			activeCount: Object.keys(values).filter((k) => k !== 'q' && k !== 'sort').length
		}),
		undefined,
		undefined,
		() => expansion
	);
	const keys = () => s.entries.map((e) => (isGroupHeader(e) ? `# ${e.label}` : e.key));
	return { s, expansion, keys };
}
const under = { under: (r: Wood) => r.under };

test('words are found in any order, without accents', () => {
	assert.deepEqual(surface({ q: 'hard ash' }).keys(), ['Ásh']);
});

test('counts leave out their own facet and mind every other', () => {
	const { s } = surface({ kind: ['soft'], cheap: ['yes'] });
	assert.deepEqual(s.counts.kind, { hard: 1, soft: 1, raw: 0 });
	assert.deepEqual(s.counts.cheap, { yes: 1 });
	assert.deepEqual(
		s.visible.map((r) => r.key),
		['Pine']
	);
});

test('rows open the rows under them', () => {
	const { s, expansion, keys } = surface({ sort: '-price' }, under);
	assert.deepEqual(keys(), ['Oak', 'Ásh', 'Pine']);
	assert.deepEqual(s.placeOf('Oak'), { depth: 0, under: 2, open: false, forced: false });
	expansion.toggle('Oak');
	assert.deepEqual(keys(), ['Oak', 'Oak planed', 'Oak rough', 'Ásh', 'Pine']);
	assert.equal(s.placeOf('Oak rough')?.depth, 1);
	assert.equal(s.shown, 3);
});

test('what was searched for under a closed row is in sight', () => {
	const { s, keys } = surface({ q: 'rough' }, under);
	assert.deepEqual(keys(), ['Oak', 'Oak rough', 'Pine', 'Pine rough']);
	assert.equal(s.placeOf('Oak')?.forced, true);
	assert.equal(s.byKey('Oak rough')?.price, 4);
	assert.deepEqual(surface({}, under).s.counts.kind, { hard: 2, soft: 1, raw: 2 });
});

test('groups hold rows that are open', () => {
	const { expansion, keys } = surface({}, { ...under, groupBy: [{ key: (r: Wood) => r.kind }] });
	expansion.toggle('Pine');
	assert.deepEqual(keys(), ['# hard', 'Oak', 'Ásh', '# soft', 'Pine', 'Pine rough']);
});

const folding = { groupBy: [{ key: (r: Wood) => r.kind, folded: (k: string) => k === 'hard' }] };
const flat = { under: undefined, ...folding };

test('a folded group stands last, closed, and opens', () => {
	const { s, keys } = surface({}, flat);
	assert.deepEqual(keys(), ['# soft', 'Pine', '# hard']);
	const hard = s.entries.at(-1)!;
	assert.ok(isGroupHeader(hard) && hard.open === false && hard.rows.length === 2);
	assert.equal(s.shown, 3, 'its rows count');
	s.toggleGroup(hard.key);
	assert.deepEqual(keys(), ['# soft', 'Pine', '# hard', 'Oak', 'Ásh']);
	s.toggleGroup(hard.key);
	assert.equal(keys().length, 3);
});

test('a search finds what is in a folded group', () => {
	const { s, keys } = surface({ q: 'hard' }, flat);
	assert.deepEqual(keys(), ['# hard', 'Oak', 'Ásh']);
	assert.ok(s.entries.every((e) => !isGroupHeader(e) || e.open === undefined));
});

test('a folded group with nothing beside it is open', () => {
	assert.deepEqual(surface({ kind: ['hard'] }, flat).keys(), ['# hard', 'Oak', 'Ásh']);
});

test('a row in a folded group can be shown', () => {
	const { s, keys } = surface({}, flat);
	s.reveal('Pine');
	assert.equal(keys().length, 3, 'one that is in sight opens nothing');
	s.reveal('Oak');
	assert.ok(keys().includes('Oak'));
});

test('a heading takes a line of its own among tiles', () => {
	assert.deepEqual(
		linesOf([0, 1, 2, 3, 0, 4], 2, (n) => n === 0),
		[[0], [1, 2], [3], [0], [4]]
	);
});

test('a filter found by typing its name is counted without the letters typed', () => {
	const flat = { under: undefined };
	const { s } = surface({ q: 'sof', cheap: ['yes'] }, flat) as {
		s: ReturnType<typeof surface>['s'];
	};
	assert.equal(s.unsearchedCounts.kind.hard, 1, 'the other filters still count');
	assert.equal(s.counts.kind.hard, 0);
});
