<script lang="ts">
	/** Everybody the workshop buys from, and beside them the one that is open. */
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import {
		NothingYet,
		Page,
		PageHeader,
		Placeholder,
		Surface,
		createBrowseState,
		type Row
	} from '@veelume/ui';
	import { keys } from '$lib/keys';
	import NewSupplier from '$lib/workshop/NewSupplier.svelte';
	import OrderShort from '$lib/workshop/OrderShort.svelte';
	import SupplierRecord from '$lib/workshop/SupplierRecord.svelte';
	import { GOODS, boughtThisYear, isClosed, onTime, type Supplier } from '$lib/workshop/suppliers';
	import {
		comingFrom,
		loadAround,
		supplierActions,
		supplierHref,
		suppliers
	} from '$lib/workshop/suppliers.svelte';

	void loadAround();

	const id = $derived(page.params.id ?? null);
	const view = $derived(page.params.view ?? 'overview');
	const supplier = $derived(id ? suppliers.byKey(id) : undefined);

	const browse = createBrowseState({
		q: { kind: 'text' },
		sells: { kind: 'many' },
		only: { kind: 'many' },
		sort: { kind: 'one', default: 'name', narrows: false }
	});

	type SupplierRow = Row & { s: Supplier };
	const descriptor = $derived({
		sources: () => suppliers.all,
		derive: (all: Supplier[]): SupplierRow[] =>
			all.map((s) => ({
				key: s.id,
				title: s.name,
				subtitle: s.town || undefined,
				badge: isClosed(s) ? { label: 'Closed', tone: 'warning' as const } : undefined,
				href: supplierHref(s.id, view, page.url.search),
				s
			})),
		searchIn: (r: SupplierRow) => [r.title, r.s.town, r.s.number, ...r.s.people.map((p) => p.name)],
		facets: [
			{
				id: 'sells',
				label: 'They sell',
				mode: 'many' as const,
				options: GOODS.map((g) => ({
					value: g,
					label: g,
					test: (r: SupplierRow) => r.s.sells.includes(g)
				}))
			},
			{
				id: 'only',
				label: 'Only those',
				mode: 'many' as const,
				options: [
					{
						value: 'coming',
						label: 'With something on the way',
						test: (r: SupplierRow) => comingFrom(r.s).length > 0
					},
					{ value: 'closed', label: 'Closed today', test: (r: SupplierRow) => isClosed(r.s) }
				]
			}
		],
		sorts: [
			{
				value: 'name',
				label: 'Name',
				compare: (a: SupplierRow, b: SupplierRow) => a.title.localeCompare(b.title)
			},
			{
				value: 'bought',
				label: 'Most bought this year',
				compare: (a: SupplierRow, b: SupplierRow) => boughtThisYear(b.s) - boughtThisYear(a.s)
			},
			{
				value: 'time',
				label: 'Most often on time',
				compare: (a: SupplierRow, b: SupplierRow) =>
					(onTime(b.s.deliveries) ?? -1) - (onTime(a.s.deliveries) ?? -1)
			}
		],
		groupBy: [
			{
				key: (r: SupplierRow) => (r.s.paused ? 'paused' : 'active'),
				label: (which: string) => (which === 'paused' ? 'Not at the moment' : 'We order from them')
			}
		]
	});

	const open = (next: string | null) =>
		goto(
			next
				? supplierHref(next, 'overview', page.url.search)!
				: `/workshop/suppliers${page.url.search}`
		);
	let making = $state(false);
	let ordering = $state.raw<Supplier | null>(null);
	const actionsFor = (s: Supplier) =>
		supplierActions(s, {
			gone: (which) => {
				if (which === id) void open(null);
			},
			order: (which) => (ordering = which)
		});
</script>

<Page>
	<PageHeader title="Suppliers" />
	<Surface.Root {descriptor} {browse} selected={id}>
		<Surface.Split>
			{#snippet list()}
				<Surface.List
					status={suppliers.status}
					error={suppliers.error}
					onrefresh={() => suppliers.refresh()}
					menu={(r: SupplierRow) => {
						const { next, further } = actionsFor(r.s);
						return next ? [next, ...further] : further;
					}}
					action={{
						label: 'New supplier',
						icon: 'add',
						shortcut: keys.newSupplier,
						onclick: () => (making = true)
					}}
				>
					{#snippet empty()}<NothingYet title="No suppliers yet" icon="company" />{/snippet}
				</Surface.List>
			{/snippet}
			{#snippet detail()}
				<Surface.Pane>
					{#if supplier}
						{#key supplier.id}
							<SupplierRecord
								{supplier}
								{view}
								href={(v) => supplierHref(supplier.id, v, page.url.search)!}
								onback={() => open(null)}
								{...actionsFor(supplier)}
							/>
						{/key}
					{:else if id && suppliers.status === 'ready'}
						<Placeholder>Supplier {id} no longer exists.</Placeholder>
					{:else}
						<Placeholder>Pick a supplier.</Placeholder>
					{/if}
				</Surface.Pane>
			{/snippet}
		</Surface.Split>
	</Surface.Root>
</Page>

{#if making}
	<NewSupplier
		onclose={() => (making = false)}
		onmade={(made) => {
			making = false;
			void open(made);
		}}
	/>
{/if}
{#if ordering}
	<OrderShort supplier={ordering} onclose={() => (ordering = null)} />
{/if}
