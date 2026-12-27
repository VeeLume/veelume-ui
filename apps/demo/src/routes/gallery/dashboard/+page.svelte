<script lang="ts">
	/**
	 * One grid, three start pages: many small cards, one large one, and a main column
	 * with a side column. The fourth shows what a card does when it is not well.
	 */
	import {
		Actions,
		Dashboard,
		Card,
		FigureCard,
		FigureSwitch,
		LeadCard,
		LineChart,
		BarChart,
		PageBody,
		Page,
		PageHeader,
		ShareBar,
		ShortList,
		Sparkline,
		StackedBar,
		Facts,
		getKitContext,
		isArrangement,
		sampleRows,
		storedValue,
		type DashboardCard,
		type PlacedCard
	} from '@veelume/ui';
	import { months, sales, weekdays } from '$lib/gallery/figures';

	const kit = getKitContext();
	const f = $derived(kit.format);
	const euro = (n: number) => f.money(n, 'EUR', 0);

	type View = 'sizes' | 'main' | 'side' | 'states';
	let view = $state<View>('sizes');
	let arranging = $state(false);

	const isStored = (v: unknown): v is PlacedCard[] | null => v === null || isArrangement(v);
	const kept = (of: View) =>
		storedValue<PlacedCard[] | null>(`gallery-dashboard-${of}`, null, isStored);
	const layouts = {
		sizes: kept('sizes'),
		main: kept('main'),
		side: kept('side'),
		states: kept('states')
	};

	// ── the workshop's figures ───────────────────────────────────────────────
	const orders = [14, 15, 13, 16, 17, 15, 18, 16, 12, null, null, null];
	const lastOrders = [11, 12, 12, 14, 13, 15, 14, 15, 14, 13, 12, 10];
	const hours = [132, 128, 141, 150, 148, 139, 152, 118, 148, null, null, null];
	const lastHours = [120, 131, 133, 140, 144, 146, 138, 121, 140, 151, 147, 98];
	const material = [5100, 4900, 6900, 7300, 7100, 6800, 7600, 6530, 6120, null, null, null];
	const lastMaterial = [4800, 5200, 6100, 6400, 6900, 7000, 6700, 6100, 6300, 6800, 7200, 5900];
	const booked = [6, 7.5, 8, 7, 5.5, 3];

	/** A small line ends where the number above it stands. */
	const so = months.slice(0, 9);

	type Measure = 'sales' | 'orders' | 'hours' | 'material';
	let measure = $state<Measure>('sales');
	const measures = $derived([
		{
			key: 'sales' as const,
			label: 'Sales in September',
			value: euro(31200),
			note: `${euro(1800)} more than in August`,
			tone: 'success' as const
		},
		{
			key: 'orders' as const,
			label: 'Open orders',
			value: f.number(12),
			note: '2 are late',
			tone: 'destructive' as const
		},
		{
			key: 'hours' as const,
			label: 'Hours booked',
			value: f.amount(148, 'h'),
			note: '30 more than in August'
		},
		{
			key: 'material' as const,
			label: 'Material',
			value: euro(6120),
			note: `${euro(410)} less than in August`,
			tone: 'success' as const
		}
	]);
	const drawn = $derived(
		{
			sales: { now: sales.thisYear, then: sales.lastYear, kind: 'money' as const },
			orders: { now: orders, then: lastOrders, kind: 'number' as const },
			hours: { now: hours, then: lastHours, kind: 'number' as const, unit: 'h' },
			material: { now: material, then: lastMaterial, kind: 'money' as const }
		}[measure]
	);

	const due = $derived(
		[
			['desk', 'Reception desk', '2026-10-02'],
			['benches', 'Benches, set of 12', '2026-10-08'],
			['shelves', 'Shelves for a library', '2026-10-15'],
			['table', 'Table with a long name that does not fit in here', '2026-10-21'],
			['stairs', 'Oak stairs', '2026-11-02'],
			['door', 'Front door', '2026-11-09'],
			['frames', 'Picture frames', '2026-11-12'],
			['bed', 'Bed and two tables', '2026-11-20'],
			['bar', 'Bar for a café', '2026-12-01']
		].map(([key, title, day], i) => ({
			key: key!,
			title: title!,
			trailing: f.date(day!, { day: 'numeric', month: 'short' }),
			badge: i ? undefined : { label: 'Late', tone: 'destructive' as const },
			href: '/gallery/list'
		}))
	);
	const low = [
		{ key: 'oak', title: 'Oak boards', left: 12, of: 40 },
		{ key: 'veneer', title: 'Oak veneer', left: 5, of: 20 },
		{ key: 'pine', title: 'Pine battens', left: 8, of: 60 },
		{ key: 'oil', title: 'Hard wax oil', left: 1, of: 6 }
	];

	const lead: DashboardCard = $derived({
		key: 'lead',
		title: 'Next to finish',
		sizes: ['2x1', '3x1', '4x1'],
		frameless: true,
		content: next
	});
	const year: DashboardCard = $derived({
		key: 'year',
		title: 'Sales over the year',
		sizes: ['2x2', '3x2', '4x2', '2x1', '4x3'],
		action: { label: 'All sales', href: '/gallery/charts' },
		content: chart
	});
	const nextUp: DashboardCard = $derived({
		key: 'due',
		title: 'Due next',
		sizes: ['1x2', '2x2', '1x3', '2x1', '3x2'],
		flush: true,
		content: list
	});
	const stock: DashboardCard = $derived({
		key: 'low',
		title: 'Running low',
		sizes: ['1x2', '2x2', '2x1'],
		flush: true,
		content: material_
	});
	const week: DashboardCard = $derived({
		key: 'week',
		title: 'Hours this week',
		sizes: ['2x1', '1x1', '2x2', '1x2'],
		content: bars
	});
	const states: DashboardCard = $derived({
		key: 'states',
		title: 'How the orders stand',
		sizes: ['2x1', '1x1', '1x2', '4x1'],
		content: stand
	});
	const facts: DashboardCard = $derived({
		key: 'facts',
		title: 'September',
		sizes: ['1x2', '2x1', '1x1'],
		content: numbers
	});

	const pages = $derived<Record<View, { cards: DashboardCard[]; usual?: PlacedCard[] }>>({
		sizes: {
			cards: [
				{ key: 'sales', title: 'Sales', sizes: ['1x1', '2x1'], frameless: true, content: figSales },
				{
					key: 'orders',
					title: 'Orders',
					sizes: ['1x1', '2x1'],
					frameless: true,
					content: figOrders
				},
				lead,
				year,
				nextUp,
				stock,
				week,
				states,
				facts
			],
			usual: [
				{ key: 'sales', size: '1x1' },
				{ key: 'orders', size: '1x1' },
				{ key: 'lead', size: '2x1' },
				{ key: 'year', size: '2x2' },
				{ key: 'due', size: '1x2' },
				{ key: 'low', size: '1x2' },
				{ key: 'week', size: '2x1' },
				{ key: 'states', size: '2x1' }
			]
		},
		main: {
			cards: [
				{
					key: 'main',
					title: 'The month',
					sizes: ['4x3', '4x2', '3x3', '2x3'],
					frameless: true,
					content: main
				},
				{ ...lead, sizes: ['2x1', '3x1', '4x1', '1x2'] },
				nextUp,
				stock,
				week
			],
			usual: [
				{ key: 'main', size: '4x3' },
				{ key: 'lead', size: '2x1' },
				{ key: 'due', size: '1x2' },
				{ key: 'low', size: '1x2' },
				{ key: 'week', size: '2x1' }
			]
		},
		side: {
			cards: [lead, facts, year, stock, nextUp, week],
			usual: [
				{ key: 'lead', size: '3x1' },
				{ key: 'facts', size: '1x2' },
				{ key: 'year', size: '3x2' },
				{ key: 'low', size: '1x2' },
				{ key: 'due', size: '3x2' },
				{ key: 'week', size: '1x1' }
			]
		},
		states: {
			cards: [
				{ key: 'none', title: 'No number', sizes: ['1x1'], frameless: true, content: figNone },
				{ key: 'old', title: 'Failed number', sizes: ['1x1'], frameless: true, content: figFailed },
				{ key: 'long', title: 'Long texts', sizes: ['1x1'], frameless: true, content: figLong },
				{
					key: 'wait',
					title: 'A number to come',
					sizes: ['1x1'],
					frameless: true,
					data: [{ hasData: false }],
					content: figWait
				},
				{
					key: 'failed',
					title: 'Sales over the year',
					sizes: ['2x2'],
					data: [
						{
							hasData: false,
							error: { kind: 'offline', message: 'GET /api/sales: connect ETIMEDOUT' },
							refresh: () => {}
						}
					],
					content: chart
				},
				{
					key: 'waiting',
					title: 'Due next',
					sizes: ['1x2'],
					flush: true,
					data: [{ hasData: false }],
					sample: listWait,
					content: list
				},
				{ key: 'empty', title: 'Running low', sizes: ['1x2'], flush: true, content: listEmpty },
				{ key: 'crash', title: 'A part that broke', sizes: ['2x1'], content: broken },
				{ key: 'blank', title: 'Hours this week', sizes: ['2x1'], content: blank }
			]
		}
	});
	const crash = (): string => {
		if (view === 'states') throw new Error('Shown on purpose: this card fails while it is drawn');
		return '';
	};
</script>

{#snippet figSales()}
	<FigureCard
		label="Sales in September"
		value={euro(31200)}
		note="{euro(1800)} more than in August"
		tone="success"
		href="/gallery/charts"
	>
		<Sparkline
			label="Sales by month"
			kind="money"
			points={so}
			values={sales.thisYear.slice(0, 9)}
		/>
	</FigureCard>
{/snippet}
{#snippet figOrders()}
	<FigureCard label="Open orders" value={f.number(12)} note="2 are late" tone="destructive">
		<Sparkline label="Open orders by month" points={so} values={orders.slice(0, 9)} />
	</FigureCard>
{/snippet}
{#snippet next()}
	<LeadCard
		about="Next to finish"
		title="Reception desk"
		icon="tools"
		action={{ label: 'Open the order', href: '/gallery/list' }}
	>
		<p>It was due on Friday, and two parts are missing.</p>
	</LeadCard>
{/snippet}
{#snippet chart()}
	<LineChart
		label="Sales over the year"
		kind="money"
		points={months}
		series={[
			{ label: '2026', values: sales.thisYear },
			{ label: '2025', values: sales.lastYear }
		]}
	/>
{/snippet}
{#snippet list()}<ShortList rows={due} />{/snippet}
{#snippet material_()}
	<ShortList rows={low}>
		{#snippet row(r)}
			<span class="min-w-0 flex-1">
				<span class="block truncate">{r.title}</span>
				<ShareBar value={r.left} total={r.of} label={r.title} text="{r.left} of {r.of}" />
			</span>
		{/snippet}
	</ShortList>
{/snippet}
{#snippet bars()}
	<BarChart
		label="Hours this week"
		unit="h"
		points={weekdays}
		series={[{ label: 'Hours', values: booked }]}
	/>
{/snippet}
{#snippet stand()}
	<StackedBar
		label="How the orders stand"
		parts={[
			{ key: 'plan', label: 'Planned', value: 5, tone: 'neutral' },
			{ key: 'work', label: 'In work', value: 4, tone: 'primary' },
			{ key: 'wait', label: 'Waiting for parts', value: 1, tone: 'warning' },
			{ key: 'late', label: 'Late', value: 2, tone: 'destructive' }
		]}
	/>
{/snippet}
{#snippet numbers()}
	<Facts
		facts={[
			{ label: 'Sales', value: euro(31200) },
			{ label: 'Open orders', value: f.number(12) },
			{ label: 'Hours', value: f.amount(148, 'h') },
			{ label: 'Material', value: euro(6120) },
			{ label: 'Delivered', value: f.number(9) }
		]}
	/>
{/snippet}
{#snippet main()}
	<Card flush>
		<FigureSwitch label="What the chart shows" figures={measures} bind:selected={measure}>
			<LineChart
				label="By month"
				kind={drawn.kind}
				unit={'unit' in drawn ? drawn.unit : undefined}
				points={months}
				series={[
					{ label: '2026', values: drawn.now },
					{ label: '2025', values: drawn.then }
				]}
			/>
		</FigureSwitch>
	</Card>
{/snippet}

{#snippet figNone()}
	<FigureCard label="Sales in October" value={null} missing="No invoice yet" />
{/snippet}
{#snippet figFailed()}
	<FigureCard
		label="Open orders"
		value={null}
		failed={{ cause: 'Could not be loaded', onretry: () => {} }}
	/>
{/snippet}
{#snippet figLong()}
	<FigureCard
		label="Umsatz seit der Eröffnung der Werkstatt"
		value={f.money(128403911.5)}
		note="Durchschnittlich 3.292.408 € in jedem Jahr seit 1987"
	>
		<Sparkline label="Sales" kind="money" points={months} values={sales.lastYear} />
	</FigureCard>
{/snippet}
{#snippet figWait()}
	<FigureCard label="Hours booked" value="000" note="As many as in May" />
{/snippet}
{#snippet listWait()}<ShortList rows={sampleRows(9)} />{/snippet}
{#snippet listEmpty()}<ShortList rows={[]} empty="Everything is in stock" />{/snippet}
{#snippet broken()}{crash()}{/snippet}
{#snippet blank()}
	<BarChart
		label="Hours this week"
		points={weekdays}
		series={[{ label: 'Hours', values: weekdays.map(() => null) }]}
		empty="Nothing was booked"
	/>
{/snippet}

<Page>
	<PageHeader
		title="Start page"
		views={[
			{ value: 'sizes', label: 'Many sizes' },
			{ value: 'main', label: 'One main card' },
			{ value: 'side', label: 'Main and side' },
			{ value: 'states', label: 'States' }
		]}
		{view}
		onview={(v) => {
			view = v as View;
			arranging = false;
		}}
	>
		{#snippet actions()}
			<Actions
				secondary={[
					{ label: 'Arrange', icon: 'dashboard', onclick: () => (arranging = !arranging) }
				]}
			/>
		{/snippet}
	</PageHeader>
	<PageBody>
		{#key view}
			<Dashboard {...pages[view]} bind:arranging bind:arrangement={layouts[view].value} />
		{/key}
	</PageBody>
</Page>
