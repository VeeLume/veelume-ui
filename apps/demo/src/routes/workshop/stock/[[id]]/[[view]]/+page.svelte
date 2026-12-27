<script lang="ts">
	/**
	 * Everything on the shelves, as a table as long as nothing is open. Beside an open
	 * material the same rows are the list.
	 */
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import {
		NothingYet,
		Page,
		PageHeader,
		Placeholder,
		Surface,
		createBrowseState,
		getKitContext,
		type Column,
		type Row
	} from '@veelume/ui';
	import MaterialRecord from '$lib/workshop/MaterialRecord.svelte';
	import StockDialog from '$lib/workshop/StockDialog.svelte';
	import {
		LEVELS,
		SUPPLIERS,
		lastDelivery,
		levelOf,
		offerOf,
		worthOf,
		type Level,
		type Material
	} from '$lib/workshop/stock';
	import {
		chosenColumns,
		isShort,
		materials,
		needs,
		stockActions,
		stockHref,
		sumOf,
		type Doing
	} from '$lib/workshop/stock.svelte';
	import { amountOf } from '$lib/workshop/units';

	const kit = getKitContext();
	const f = $derived(kit.format);

	const id = $derived(page.params.id ?? null);
	const view = $derived(page.params.view ?? 'overview');
	const material = $derived(id ? materials.byKey(id) : undefined);
	const wanted = $derived(needs());

	const browse = createBrowseState({
		q: { kind: 'text' },
		kind: { kind: 'many' },
		level: { kind: 'many' },
		wood: { kind: 'many' },
		supplier: { kind: 'many' },
		only: { kind: 'many' },
		sort: { kind: 'one', default: '', narrows: false }
	});

	type StockRow = Row & { m: Material; needed: number };

	const columns: Column<StockRow>[] = $derived([
		{ id: 'name', label: 'Material', value: (r) => r.title },
		{ id: 'kind', label: 'Kind', value: (r) => r.m.kind, group: 'About it' },
		{
			id: 'shelf',
			label: 'Shelf',
			value: (r) => r.m.shelf,
			edit: (r, shelf) => materials.save(r.key, { shelf: String(shelf ?? '') }),
			group: 'About it'
		},
		{
			id: 'level',
			label: 'Status',
			value: (r) => ['out', 'low', 'enough'].indexOf(levelOf(r.m)),
			badge: (r) => LEVELS[levelOf(r.m)],
			group: 'Stock'
		},
		{
			id: 'stock',
			label: 'Stock',
			hint: 'The bar is full at three times what there should be',
			value: (r) => r.m.stock,
			kind: 'number',
			text: (r) => amountOf(f, r.m.stock, r.m.unit),
			bar: (r) => Math.min(1, r.m.stock / (r.m.enough * 3)),
			tone: (r) => (levelOf(r.m) === 'enough' ? undefined : 'warning'),
			group: 'Stock'
		},
		{
			id: 'enough',
			label: 'At least',
			hint: 'Below this it is ordered again',
			value: (r) => r.m.enough,
			kind: 'number',
			edit: (r, enough) => materials.save(r.key, { enough: Number(enough ?? 0) }),
			group: 'Stock'
		},
		{
			id: 'needed',
			label: 'Needed',
			hint: 'For orders that are not cut yet',
			value: (r) => r.needed || null,
			kind: 'number',
			tone: (r) => (r.needed > r.m.stock ? 'destructive' : undefined),
			group: 'Stock'
		},
		{
			id: 'coming',
			label: 'On the way',
			value: (r) => r.m.coming?.due,
			text: (r) => (r.m.coming ? amountOf(f, r.m.coming.amount, r.m.unit) : undefined),
			detail: (r) => (r.m.coming ? f.date(r.m.coming.due) : undefined),
			group: 'Stock'
		},
		{
			id: 'supplier',
			label: 'Supplier',
			value: (r) => r.m.supplier,
			group: 'About it',
			off: true
		},
		{
			id: 'price',
			label: 'Price',
			note: 'for one',
			value: (r) => offerOf(r.m).price_cents / 100,
			kind: 'money',
			off: true,
			group: 'Money'
		},
		{
			id: 'worth',
			label: 'Worth',
			value: (r) => worthOf(r.m) / 100,
			kind: 'money',
			digits: 0,
			total: 'sum',
			group: 'Money'
		},
		{
			id: 'delivered',
			label: 'Last delivery',
			value: (r) => lastDelivery(r.m),
			kind: 'date',
			group: 'Stock',
			off: true
		}
	]);

	const values = (of: (m: Material) => string | null) =>
		[...new Set(materials.all.map(of))]
			.filter((v) => v !== null)
			.sort()
			.map((v) => ({ value: v, label: v, test: (r: StockRow) => of(r.m) === v }));

	const descriptor = $derived({
		sources: () => materials.all,
		derive: (all: Material[]): StockRow[] =>
			all.map((m) => ({
				key: m.id,
				title: m.name,
				subtitle: `Shelf ${m.shelf}`,
				trailing: amountOf(f, m.stock, m.unit),
				badge: levelOf(m) === 'enough' ? undefined : LEVELS[levelOf(m)],
				href: stockHref(m.id, view, page.url.search),
				needed: sumOf(wanted.get(m.name)),
				m
			})),
		searchIn: (r: StockRow) => [r.title, r.key, r.m.supplier, r.m.shelf],
		columns,
		facets: [
			{ id: 'kind', label: 'Kind', mode: 'many' as const, options: values((m) => m.kind) },
			{
				id: 'level',
				label: 'Status',
				mode: 'many' as const,
				options: (Object.keys(LEVELS) as Level[]).map((l) => ({
					value: l,
					label: LEVELS[l].label,
					test: (r: StockRow) => levelOf(r.m) === l
				}))
			},
			{ id: 'wood', label: 'Wood', mode: 'many' as const, options: values((m) => m.wood) },
			{
				id: 'supplier',
				label: 'Supplier',
				mode: 'many' as const,
				options: SUPPLIERS.map((s) => ({
					value: s,
					label: s,
					test: (r: StockRow) => r.m.supplier === s
				}))
			},
			{
				id: 'only',
				label: 'Only those',
				mode: 'many' as const,
				options: [
					{ value: 'short', label: 'To order', test: (r: StockRow) => isShort(r.m, r.needed) },
					{ value: 'coming', label: 'On the way', test: (r: StockRow) => !!r.m.coming },
					{ value: 'needed', label: 'Needed for an order', test: (r: StockRow) => r.needed > 0 }
				]
			}
		]
	});

	let asking = $state.raw<{ id: string; doing: Doing } | null>(null);
	const asked = $derived(asking ? materials.byKey(asking.id) : undefined);
	const actionsFor = (m: Material) =>
		stockActions(
			m,
			sumOf(wanted.get(m.name)),
			(which, doing) => (asking = { id: which.id, doing })
		);
	const back = () => goto(`/workshop/stock${page.url.search}`);
</script>

<Page>
	<PageHeader title="Stock" />
	<Surface.Root
		{descriptor}
		{browse}
		selected={id}
		columns={chosenColumns.value ?? undefined}
		oncolumns={(ids) => (chosenColumns.value = ids)}
	>
		<Surface.Split detail={id ? record : undefined}>
			{#snippet list()}
				<Surface.List
					form="table"
					filters="words"
					status={materials.status}
					error={materials.error}
					onrefresh={() => materials.refresh()}
					menu={(r: StockRow) => actionsFor(r.m)}
				>
					{#snippet empty()}
						<NothingYet title="The shelves are empty" icon="stock" />
					{/snippet}
				</Surface.List>
			{/snippet}
		</Surface.Split>
	</Surface.Root>
</Page>

{#snippet record()}
	<Surface.Pane>
		{#if material}
			{#key material.id}
				<MaterialRecord
					{material}
					{view}
					href={(v) => stockHref(material.id, v, page.url.search)}
					onback={back}
					actions={actionsFor(material)}
					needed={wanted.get(material.name) ?? []}
				/>
			{/key}
		{:else if materials.status === 'ready'}
			<Placeholder>Material {id} no longer exists.</Placeholder>
		{/if}
	</Surface.Pane>
{/snippet}

{#if asking && asked}
	<StockDialog material={asked} doing={asking.doing} onclose={() => (asking = null)} />
{/if}
