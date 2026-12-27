<script lang="ts">
	/** One material: how much there is, who sells it for what, and where it went. */
	import {
		Actions,
		Compare,
		Facts,
		LineChart,
		Notice,
		PageHeader,
		RangeBars,
		Section,
		ShareBar,
		ShortList,
		Surface,
		getKitContext,
		type Action,
		type CompareAttribute,
		type Fact
	} from '@veelume/ui';
	import { dayFromNow } from './orders';
	import { LEVELS, levelOf, offerOf, weekly, worthOf, type Material, type Offer } from './stock';
	import { sumOf, type Need } from './stock.svelte';
	import { orderHref } from './store.svelte';
	import { supplierId } from './suppliers';
	import { supplierHref } from './suppliers.svelte';
	import { amountOf } from './units';

	let {
		material: m,
		view,
		href,
		onback,
		actions: possible,
		needed
	}: {
		material: Material;
		view: string;
		href: (view: string) => string;
		onback: () => void;
		/** The first is the one that is due. */
		actions: [Action, ...Action[]];
		needed: Need[];
	} = $props();

	const kit = getKitContext();
	const f = $derived(kit.format);
	const euros = (cents: number) => f.money(cents / 100);
	const amount = (n: number) => amountOf(f, n, m.unit);
	const short = $derived(sumOf(needed) - m.stock);

	const facts: Fact[] = $derived([
		{ label: 'Number', value: m.id },
		{ label: 'Kind', value: m.kind },
		{ label: 'Shelf', value: m.shelf },
		{ label: 'Supplier', value: m.supplier, href: supplierHref(supplierId(m.supplier)) },
		{ label: 'Price', value: euros(offerOf(m).price_cents) },
		{ label: 'Worth', value: euros(worthOf(m)) },
		{ label: 'Status', badge: LEVELS[levelOf(m)] }
	]);
	const weeks = $derived(weekly(m));

	const attributes: CompareAttribute<Offer>[] = $derived([
		{
			key: 'price',
			label: 'Price each',
			value: (o) => o.price_cents,
			scale: 100,
			format: { style: 'currency', currency: 'EUR' },
			better: 'lower'
		},
		{ key: 'days', label: 'Days until here', value: (o) => o.days, better: 'lower' },
		{ key: 'least', label: 'Smallest amount', value: (o) => amount(o.least) }
	]);
	const moves = $derived(
		m.moves.map((v, i) => ({
			key: String(i),
			title: v.what,
			subtitle: f.date(v.at, 'full'),
			trailing: `${v.amount > 0 ? '+' : ''}${amount(v.amount)}`,
			href: v.order && orderHref(v.order, 'items', '')
		}))
	);
</script>

<PageHeader
	title={m.name}
	{onback}
	backAlways
	{view}
	views={[
		{ value: 'overview', label: 'Overview', icon: 'info', href: href('overview') },
		{
			value: 'offers',
			label: 'Offers',
			icon: 'money',
			count: m.offers.length,
			href: href('offers')
		},
		{ value: 'moves', label: 'In and out', icon: 'history', href: href('moves') }
	]}
>
	{#snippet actions()}
		<Actions primary={possible[0]} overflow={possible.slice(1)} />
	{/snippet}
</PageHeader>

<Surface.PaneBody flush>
	{#if view === 'offers'}
		<Section flush title="What they offer today">
			<Compare
				entities={m.offers}
				{attributes}
				keyOf={(o) => o.supplier}
				labelOf={(o) => o.supplier}
			/>
		</Section>
		<Section
			title="Over the last year"
			note="From the lowest to the highest price, with today's marked."
		>
			<RangeBars
				kind="money"
				rows={m.offers.map((o) => ({
					key: o.supplier,
					label: o.supplier,
					from: o.lowest_cents / 100,
					to: o.highest_cents / 100,
					mark: o.price_cents / 100
				}))}
			/>
		</Section>
	{:else if view === 'moves'}
		<Section flush><ShortList rows={moves} limit={moves.length} /></Section>
	{:else}
		{#if m.coming}
			<Section>
				<Notice
					tone={m.coming.due < dayFromNow(0) ? 'warning' : 'info'}
					title="{amount(m.coming.amount)} on the way from {m.coming.supplier}"
				>
					{m.coming.due < dayFromNow(0)
						? `It should have been here on ${f.date(m.coming.due, 'full')}.`
						: `Expected on ${f.date(m.coming.due, 'full')}.`}
				</Notice>
			</Section>
		{/if}
		<Section title="On the shelf">
			<ShareBar
				value={m.stock}
				total={m.enough}
				tone={levelOf(m) === 'enough' ? 'success' : 'warning'}
				label="On the shelf"
				text="{amount(m.stock)}, at least {f.number(m.enough)} wanted"
			/>
		</Section>
		<Section><Facts {facts} /></Section>
		{#if needed.length}
			<Section
				flush
				title="Orders that need it"
				note={short > 0
					? `Together ${amount(sumOf(needed))}, which is ${amount(short)} more than there is.`
					: `Together ${amount(sumOf(needed))}. There is enough.`}
			>
				<ShortList
					rows={needed.map(({ order, amount: n }) => ({
						key: order.id,
						title: order.title,
						subtitle: order.customer,
						trailing: amount(n),
						href: orderHref(order.id, 'items', '')
					}))}
				/>
			</Section>
		{/if}
		<Section title="The last twelve weeks">
			<LineChart
				label="Stock of {m.name} at the end of each week"
				unit={m.unit}
				height={140}
				points={weeks.map((w) => ({ label: f.date(w.at), title: f.date(w.at, 'full') }))}
				series={[
					{ label: 'In stock', values: weeks.map((w) => w.stock) },
					{ label: 'At least', values: weeks.map(() => m.enough) }
				]}
			/>
		</Section>
	{/if}
</Surface.PaneBody>
