<script lang="ts">
	/** Where the day begins: what is late, what comes next, and how it all stands. */
	import { goto } from '$app/navigation';
	import {
		Actions,
		BarChart,
		Dashboard,
		FigureCard,
		LeadCard,
		Page,
		PageBody,
		PageHeader,
		ShareBars,
		ShortList,
		Sparkline,
		StackedBar,
		getKitContext,
		isArrangement,
		storedValue,
		type PlacedCard
	} from '@veelume/ui';
	import { keys } from '$lib/keys';
	import NewOrder from '$lib/workshop/NewOrder.svelte';
	import { byTime, seedAppointments, titleOf } from '$lib/workshop/appointments';
	import { appointmentHref, appointments } from '$lib/workshop/appointments.svelte';
	import { finished, inTime, months, share } from '$lib/workshop/duration';
	import { weekHours } from '$lib/workshop/house.svelte';
	import { hoursOf, isAway, leftOf, mondays, partsOf, roomIn } from '$lib/workshop/load';
	import { PEOPLE, dayFromNow, isDone, isLate, priceOf, seed } from '$lib/workshop/orders';
	import { seedStock } from '$lib/workshop/stock';
	import { isShort, materials, needs, stockHref, sumOf } from '$lib/workshop/stock.svelte';
	import { orderHref, orders, root } from '$lib/workshop/store.svelte';
	import { amountOf, at, dayName } from '$lib/workshop/units';

	for (const each of [orders, materials, appointments]) void each.prefetch();
	/** Stand in for the real ones until they are there. */
	const allOrders = $derived(orders.hasData ? orders.all : seed());
	const allMaterials = $derived(materials.hasData ? materials.all : seedStock());
	const allAppointments = $derived(
		appointments.hasData ? appointments.all : seedAppointments(seed())
	);

	const kit = getKitContext();
	const f = $derived(kit.format);
	const shortDay = (day: string) => f.date(day, { day: 'numeric', month: 'short' });
	const today = dayFromNow(0);

	// ── orders ───────────────────────────────────────────────────────────────
	const open = $derived(
		allOrders
			.filter((o) => !isDone(o))
			.toSorted((a, b) => (a.due ?? '9').localeCompare(b.due ?? '9'))
	);
	const late = $derived(open.filter(isLate));
	/** One that waits cannot be gone on with, however late it is. */
	const first = $derived(open.find((o) => !o.waiting));
	const waiting = $derived(open.filter((o) => o.waiting));
	const due = $derived(
		open
			.filter((o) => o.due && o !== first)
			.map((o) => ({
				key: o.id,
				title: o.title,
				trailing: shortDay(o.due!),
				badge: isLate(o) ? { label: 'Late', tone: 'destructive' as const } : undefined,
				href: orderHref(o.id, 'overview', '')
			}))
	);

	// ── what was delivered ────────────────────────────────────────────────────────────────
	const year = $derived(months(finished(allOrders)));
	const sales = $derived(year.map((m) => m.of.reduce((n, o) => n + priceOf(o), 0) / 100));
	const points = $derived(
		year.map(({ month }) => ({
			label: f.date(`${month}-01`, { month: 'short' }),
			title: f.date(`${month}-01`, 'month')
		}))
	);
	const kept = $derived(
		share(
			year.flatMap((m) => m.of),
			inTime
		)
	);

	// ── people ───────────────────────────────────────────────────────────────
	const coming = mondays(1)[0] > today;
	const hours = $derived(hoursOf(partsOf(allOrders)).map((weeks) => weeks[0]));
	/** One scale for all, or everybody with too much would have the same full bar. */
	const most = $derived(Math.max(weekHours(), ...hours.map((h) => h ?? 0)));
	const busy = $derived(
		PEOPLE.map((who, i) => ({
			key: who,
			label: who,
			value: hours[i],
			total: most,
			text: f.amount(hours[i] ?? 0, 'h'),
			missing: 'Away',
			tone:
				(hours[i] ?? 0) > weekHours() || (hours[i] && isAway(who, 0))
					? ('warning' as const)
					: undefined
		}))
	);
	const next = $derived(
		allAppointments
			.filter((a) => a.day >= today && !a.off && !a.done)
			.toSorted(byTime)
			.map((a) => ({
				key: a.id,
				title: titleOf(a),
				subtitle: `${dayName(f, a.day)} at ${f.time(at(a.day, a.from))}`,
				href: appointmentHref(a.id)
			}))
	);

	// ── stock ────────────────────────────────────────────────────────────────
	const wanted = $derived(needs());
	const short = $derived(
		allMaterials
			.map((m) => ({ m, needed: sumOf(wanted.get(m.name)) }))
			.filter(({ m, needed }) => isShort(m, needed))
			.map(({ m, needed }) => ({
				key: m.id,
				title: m.name,
				left: m.stock,
				of: Math.max(m.enough, needed),
				trailing: `${f.number(m.stock)} of ${amountOf(f, Math.max(m.enough, needed), m.unit)}`,
				href: stockHref(m.id, 'overview', '')
			}))
			.sort((a, b) => a.left / a.of - b.left / b.of)
	);
	const arriving = $derived(
		allMaterials
			.flatMap(({ coming, ...m }) => (coming ? [{ m, coming }] : []))
			.sort((a, b) => a.coming.due.localeCompare(b.coming.due))
			.map(({ m, coming }) => ({
				key: m.id,
				title: m.name,
				badge: coming.due < today ? { label: 'Late', tone: 'destructive' as const } : undefined,
				trailing: shortDay(coming.due),
				href: stockHref(m.id, 'overview', '')
			}))
	);

	// ── the cards ────────────────────────────────────────────────────────────
	const usual: PlacedCard[] = [
		{ key: 'open', size: '1x1' },
		{ key: 'time', size: '1x1' },
		{ key: 'first', size: '2x1' },
		{ key: 'sales', size: '2x2' },
		{ key: 'due', size: '1x2' },
		{ key: 'next', size: '1x2' },
		{ key: 'busy', size: '1x2' },
		{ key: 'waiting', size: '1x2' },
		{ key: 'short', size: '1x2' },
		{ key: 'arriving', size: '1x2' }
	];
	const arrangement = storedValue<PlacedCard[] | null>(
		'veelume-ui-demo:workshop-overview',
		null,
		(v): v is PlacedCard[] | null => v === null || isArrangement(v)
	);
	let arranging = $state(false);
	let making = $state(false);
</script>

{#snippet openOrders()}
	<FigureCard label="Open orders" value={f.number(open.length)} href="{root}/orders">
		<StackedBar
			label="How they stand"
			parts={[
				{ key: 'late', label: 'Late', value: late.length, tone: 'destructive' },
				{
					key: 'time',
					label: 'In time',
					value: open.filter((o) => o.due && !isLate(o)).length,
					tone: 'primary'
				},
				{
					key: 'never',
					label: 'No date',
					value: open.filter((o) => !o.due).length,
					tone: 'neutral'
				}
			]}
		/>
	</FigureCard>
{/snippet}
{#snippet onTime()}
	<FigureCard
		label="Delivered on time"
		value={kept === null ? null : f.percent(kept)}
		missing="Nothing is delivered yet"
		note="In the last twelve months"
		href="{root}/planning/time"
	>
		<Sparkline
			label="On time by month"
			kind="percent"
			{points}
			values={year.map((m) => share(m.of, inTime))}
		/>
	</FigureCard>
{/snippet}
{#snippet firstOrder()}
	{#if first}
		<LeadCard
			about="To go on with first"
			title={first.title}
			icon="tools"
			action={{ label: 'Open the order', href: orderHref(first.id, 'overview', '') }}
		>
			<p>
				For {first.customer}.
				{#if first.due}
					It {isLate(first) ? 'was' : 'is'} due on {f.date(first.due, {
						weekday: 'long',
						day: 'numeric',
						month: 'long'
					})}, with {f.amount(leftOf(first), 'h')} left to do.{/if}
			</p>
		</LeadCard>
	{:else}
		<LeadCard
			title="Everything is delivered"
			icon="done"
			action={{ label: 'New order', onclick: () => (making = true) }}
		/>
	{/if}
{/snippet}
{#snippet salesByMonth()}
	<BarChart
		label="Worth of the delivered orders by month"
		kind="money"
		digits={0}
		{points}
		series={[{ label: 'Delivered', values: sales }]}
	/>
{/snippet}
{#snippet dueNext()}
	<ShortList rows={due} allHref="{root}/orders" empty="No order has a date" />
{/snippet}
{#snippet appointmentsNext()}
	<ShortList rows={next} allHref="{root}/planning/appointments" empty="Nobody has to be anywhere" />
{/snippet}
{#snippet everybody()}<ShareBars rows={busy} />{/snippet}
{#snippet toOrder()}
	<ShortList rows={short} allHref="{root}/stock?only=short" empty="There is enough of everything" />
{/snippet}
{#snippet onTheWay()}
	<ShortList rows={arriving} allHref="{root}/stock?only=coming" empty="Nothing is on the way" />
{/snippet}
{#snippet waitingFor()}
	<ShortList
		rows={waiting.map((o) => ({
			key: o.id,
			title: o.title,
			subtitle: `For ${o.waiting}`,
			href: orderHref(o.id, 'overview', '')
		}))}
		empty="No order waits for anything"
	/>
{/snippet}

<Page>
	<PageHeader title="Overview">
		{#snippet actions()}
			<Actions
				secondary={[
					{
						label: 'New order',
						icon: 'add',
						shortcut: keys.newOrder,
						onclick: () => (making = true)
					},
					{ label: 'Arrange', icon: 'dashboard', onclick: () => (arranging = !arranging) }
				]}
			/>
		{/snippet}
	</PageHeader>
	<PageBody>
		<Dashboard
			{usual}
			bind:arranging
			bind:arrangement={arrangement.value}
			cards={[
				{
					key: 'open',
					title: 'Open orders',
					sizes: ['1x1', '2x1'],
					frameless: true,
					data: [orders],
					content: openOrders
				},
				{
					key: 'time',
					title: 'Delivered on time',
					sizes: ['1x1', '2x1'],
					frameless: true,
					data: [orders],
					content: onTime
				},
				{
					key: 'first',
					title: 'To go on with first',
					sizes: ['2x1', '3x1', '4x1'],
					frameless: true,
					data: [orders],
					content: firstOrder
				},
				{
					key: 'sales',
					title: 'Delivered by month',
					sizes: ['2x2', '3x2', '4x2', '2x1'],
					action: { label: 'How long it takes', href: `${root}/planning/time` },
					data: [orders],
					content: salesByMonth
				},
				{
					key: 'due',
					title: 'Due next',
					sizes: ['1x2', '2x2', '1x3', '2x1'],
					flush: true,
					data: [orders],
					content: dueNext
				},
				{
					key: 'next',
					title: 'Appointments',
					sizes: ['1x2', '2x2', '1x3', '2x1'],
					flush: true,
					data: [appointments],
					content: appointmentsNext
				},
				{
					key: 'busy',
					title: coming ? 'Hours next week' : 'Hours this week',
					note: `Yellow is more than the ${f.amount(weekHours(), 'h')} somebody has.`,
					sizes: ['1x2', '2x1', '2x2'],
					action: { label: 'All weeks', href: `${root}/planning/people` },
					data: [orders],
					content: everybody
				},
				{
					key: 'short',
					title: 'To order',
					sizes: ['1x2', '2x2', '1x3', '2x1'],
					flush: true,
					data: [materials, orders],
					content: toOrder
				},
				{
					key: 'arriving',
					title: 'On the way',
					sizes: ['1x2', '2x2', '2x1'],
					flush: true,
					data: [materials],
					content: onTheWay
				},
				{
					key: 'waiting',
					title: 'Waiting for something',
					sizes: ['1x2', '2x2', '1x1'],
					flush: true,
					data: [orders],
					content: waitingFor
				}
			]}
		/>
	</PageBody>
</Page>

{#if making}
	<NewOrder
		onclose={() => (making = false)}
		onmade={(made) => {
			making = false;
			void goto(orderHref(made, 'overview', ''));
		}}
	/>
{/if}
