<script lang="ts">
	/**
	 * The Catalog archetype at stress scale — N:1 derivation over the 1.5M
	 * collection's 10k set, bundled by party name (given + surname, suffix
	 * stripped): ~500 bundles of ~20 entries each.
	 *
	 * This is the windowed VARIABLE-HEIGHT case the loans-shaped pages cannot
	 * reach: well past the window's threshold, with bundles that open their entries
	 * as rows under them. The `size` facet filters on
	 * a DERIVED property — derive-before-filter, same as Hearth's `owned`.
	 */
	import { getKitContext, createBrowseState, Surface, type Row } from '@veelume/ui';
	import { entries, type Entry } from '$lib/stress.svelte';

	const kit = getKitContext();

	type PartyRow = Row & { members: Entry[]; total: number; date?: string; under?: PartyRow[] };

	const view = $derived(entries.query({ cap: 10_000 }));

	const browse = createBrowseState({
		q: { kind: 'text' },
		size: { kind: 'many' },
		sort: { kind: 'one', default: 'entries', narrows: false }
	});

	const descriptor = {
		sources: () => view.all,
		derive: (records: Entry[]): PartyRow[] => {
			const groups = new Map<string, Entry[]>();
			for (const e of records) {
				const name = e.party.replace(/ \d+$/, '');
				const list = groups.get(name);
				if (list) list.push(e);
				else groups.set(name, [e]);
			}
			return [...groups.entries()].map(([name, members]) => ({
				key: name,
				title: name,
				members,
				total: members.reduce((sum, e) => sum + e.cents, 0),
				under: members.map((e) => ({
					key: String(e.id),
					title: `Entry ${e.id}`,
					members: [e],
					total: e.cents,
					date: e.date
				}))
			}));
		},
		searchIn: (r: PartyRow) => [r.title],
		under: (r: PartyRow) => r.under,
		columns: [
			{ id: 'name', label: 'Name', value: (r: PartyRow) => r.title },
			{
				id: 'date',
				label: 'Date',
				value: (r: PartyRow) => r.date,
				kind: 'date' as const,
				text: (r: PartyRow) => (r.date ? kit.format.date(r.date, 'full') : ' ')
			},
			{
				id: 'count',
				label: 'Entries',
				value: (r: PartyRow) => r.members.length,
				total: 'sum' as const
			},
			{
				id: 'sum',
				label: 'Total',
				value: (r: PartyRow) => r.total / 100,
				kind: 'money' as const,
				digits: 2,
				total: 'sum' as const
			}
		],
		facets: [
			{
				id: 'size',
				label: 'Size',
				mode: 'many' as const,
				options: [
					{ value: 'large', label: '20+ entries', test: (r: PartyRow) => r.members.length >= 20 },
					{
						value: 'refunds',
						label: 'Has refunds',
						test: (r: PartyRow) => r.members.some((e) => e.kind === 'refund')
					},
					{ value: 'negative', label: 'Negative total', test: (r: PartyRow) => r.total < 0 }
				]
			}
		],
		sorts: [
			{
				value: 'entries',
				label: 'Entries',
				compare: (a: PartyRow, b: PartyRow) => b.members.length - a.members.length
			},
			{ value: 'total', label: 'Total', compare: (a: PartyRow, b: PartyRow) => b.total - a.total },
			{
				value: 'name',
				label: 'Name',
				compare: (a: PartyRow, b: PartyRow) => a.title.localeCompare(b.title)
			}
		]
	};
</script>

<div class="flex h-full min-h-0 flex-col gap-3 p-4">
	<header class="flex items-center gap-3">
		<h1 class="text-lg font-semibold">Stress test, catalog archetype</h1>
		<a class="text-sm underline underline-offset-2" href="/stress">instrument</a>
		<a class="text-sm underline underline-offset-2" href="/stress/list">list archetype</a>
		<span class="ml-auto text-xs text-muted-foreground">
			{view.status}, {kit.format.number(view.all.length)} entries so far
		</span>
	</header>

	<Surface.Root {descriptor} {browse} class="min-h-0 flex-1">
		<Surface.List
			form="table"
			status={view.status}
			error={view.error}
			fetching={view.fetching}
			hasMore={view.hasMore}
			onloadmore={() => entries.loadMore({ cap: 10_000 })}
		></Surface.List>
	</Surface.Root>
</div>
