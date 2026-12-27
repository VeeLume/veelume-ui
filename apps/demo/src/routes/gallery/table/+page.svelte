<script lang="ts">
	import { Surface, type Column } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { staticBrowse } from '$lib/gallery/fixtures.svelte';
	import { wait } from '$lib/gallery/stand-in';
	import { columns, manyWoods, shelf, some, type Wood } from '$lib/gallery/wood';

	let chosen = $state<string[]>();
	let picked = $state<string | null>('w2');

	const grouped = { ...shelf, groupBy: [{ key: (w: Wood) => w.sort }] };
	const folded = {
		...shelf,
		groupBy: [
			{ key: (w: Wood) => w.sort, folded: (sort: string) => sort === shelf.sources()[0].sort }
		]
	};
	const many = { ...shelf, sources: () => manyWoods };
	const nothing = { ...shelf, sources: () => [] };
	const failing = {
		...some(4),
		derive: (ws: Wood[]) =>
			ws.map((w, i) =>
				i === 1 ? { ...w, failed: { cause: 'Its supplier could not be read.', onretry() {} } } : w
			)
	};

	// ── typed over in place ────────────────────────────────────────────────
	let stock = $state(some(6).sources());
	const change = (patch: (w: Wood, v: never) => Partial<Wood>) => async (w: Wood, v: unknown) => {
		await wait(500);
		const next = patch(w, v as never);
		if ((next.price ?? 0) > 1000) throw { kind: 'refused', message: 'More than 1,000 is refused' };
		stock = stock.map((x) => (x.key === w.key ? { ...x, ...next } : x));
	};
	const editable: Column<Wood>[] = [
		columns[0],
		{ ...columns[2], edit: change((_, supplier: string) => ({ supplier })) },
		{ ...columns[4], bar: undefined, edit: change((_, stock: number) => ({ stock })) },
		{ ...columns[5], edit: change((_, price: number | null) => ({ price })) },
		columns[7]
	];
	const typed = { ...shelf, sources: () => stock, columns: editable, facets: [] };
</script>

<Page
	wide
	title="Table"
	intro="For sorting, totals and reading a value down a column. The page describes each column once; aligned rows, the table and the choice of columns all draw from that. Where it gets narrow, the same rows are a list."
>
	<Case
		title="All of it"
		note="A press on a heading sorts, the second turns it round and the third lets go. With Shift it sorts by both. What has no value stands last either way. The totals follow the filters, and the columns can be chosen beside them."
		frame={false}
	>
		<div class="h-[28rem]">
			<Surface.Root
				descriptor={shelf}
				browse={staticBrowse({ sort: '-stock' })}
				selected={picked}
				columns={chosen}
				oncolumns={(ids) => (chosen = ids)}
			>
				<Surface.List form="table" onselect={(w) => (picked = w.key)} />
			</Surface.Root>
		</div>
	</Case>

	<Case
		title="Aligned rows"
		note="The same columns without headings and totals, for values that explain themselves."
		frame={false}
	>
		<Surface.Root descriptor={{ ...some(6), facets: [] }} browse={staticBrowse()}>
			<Surface.List form="rows" onselect={() => {}} />
		</Surface.Root>
	</Case>

	<Case
		title="In groups"
		note="A group says what it comes to, each figure under its own column."
		frame={false}
	>
		<div class="h-96">
			<Surface.Root descriptor={grouped} browse={staticBrowse()}>
				<Surface.List form="table" />
			</Surface.Root>
		</div>
	</Case>

	<Case
		title="A group that begins closed"
		note="Its figures stay in sight while its rows are folded away."
		frame={false}
	>
		<div class="h-96">
			<Surface.Root descriptor={folded} browse={staticBrowse()}>
				<Surface.List form="table" />
			</Surface.Root>
		</div>
	</Case>

	<Case
		title="On a phone"
		note="Narrower than a table can be read, every form is the list. Its panel offers the columns to sort by."
		frame={false}
	>
		<div class="h-80 max-w-sm">
			<Surface.Root descriptor={shelf} browse={staticBrowse()}>
				<Surface.List form="table" onselect={() => {}} />
			</Surface.Root>
		</div>
	</Case>

	<Case
		title="Too wide"
		note="It scrolls sideways, and the first column stays to say which row it is."
		frame={false}
	>
		<div class="h-72 max-w-2xl">
			<Surface.Root
				descriptor={shelf}
				browse={staticBrowse()}
				columns={columns.map((c) => c.id)}
				oncolumns={() => {}}
			>
				<Surface.List form="table" />
			</Surface.Root>
		</div>
	</Case>

	<Case
		title="Typed over in place"
		note="Supplier, stock and price read as text until they are entered. Enter goes down the column, Tab along the row, Escape puts the value back. A dot marks what is not stored yet, and a price above 1,000 is refused."
		frame={false}
	>
		<Surface.Root descriptor={typed} browse={staticBrowse()}>
			<Surface.List form="table" />
		</Surface.Root>
	</Case>

	<Case
		title="3,000 rows"
		note="Only what is visible is drawn. The columns take their width from all rows, so they keep still while it scrolls and while you search."
		frame={false}
	>
		<div class="h-96">
			<Surface.Root descriptor={many} browse={staticBrowse()}>
				<Surface.List form="table" />
			</Surface.Root>
		</div>
	</Case>

	<Case title="Loading" note="Bars where the values will be." frame={false}>
		<Surface.Root descriptor={nothing} browse={staticBrowse()}>
			<Surface.List form="table" status="loading" />
		</Surface.Root>
	</Case>

	<Case title="A row that could not be loaded" frame={false}>
		<Surface.Root descriptor={failing} browse={staticBrowse()}>
			<Surface.List form="table" />
		</Surface.Root>
	</Case>

	<Case title="Nothing matches" frame={false}>
		<Surface.Root descriptor={shelf} browse={staticBrowse({ q: 'granite' })}>
			<Surface.List form="table" />
		</Surface.Root>
	</Case>
</Page>
