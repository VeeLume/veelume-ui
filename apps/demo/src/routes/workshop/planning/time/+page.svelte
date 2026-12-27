<script lang="ts">
	/** How long orders really take, so that the next date given is one that holds. */
	import {
		BarChart,
		Card,
		Distribution,
		Failed,
		FigureSwitch,
		LineChart,
		Page,
		PageBody,
		PageHeader,
		RangeBars,
		ShortList,
		Skeleton,
		bucketsOf,
		getKitContext
	} from '@veelume/ui';
	import {
		byThing,
		finished,
		inTime,
		middle,
		months,
		over,
		share,
		stepByStep
	} from '$lib/workshop/duration';
	import { seed } from '$lib/workshop/orders';
	import { orderHref, orders } from '$lib/workshop/store.svelte';
	import { amountOf } from '$lib/workshop/units';

	void orders.prefetch();
	/** Stands in for the orders until they are there. */
	const held = $derived(orders.hasData ? orders.all : seed());

	const kit = getKitContext();
	const f = $derived(kit.format);
	const days = (n: number) => amountOf(f, Math.round(n), 'days');

	const all = $derived(finished(held));
	const usual = $derived(middle(all.map((o) => o.days)));
	const more = $derived(over(all));
	const onTime = $derived(share(all, inTime));
	const late = $derived(all.filter((o) => !inTime(o)).length);

	let shown = $state<'days' | 'hours' | 'time'>('days');
	const year = $derived(months(all));
	const points = $derived(
		year.map(({ month }) => ({
			label: f.date(`${month}-01`, { month: 'short' }),
			title: f.date(`${month}-01`, 'month')
		}))
	);
	const hours = (of: typeof all, which: 'hours' | 'planned') =>
		of.length ? of.reduce((n, o) => n + o[which], 0) : null;

	const slowest = $derived(
		all
			.toSorted((a, b) => b.days - a.days)
			.map((o) => ({
				key: o.id,
				title: o.title,
				subtitle: o.customer,
				trailing: days(o.days),
				href: orderHref(o.id, 'history', '')
			}))
	);
</script>

{#snippet cards()}
	<PageBody cards>
		<Card
			wide
			flush
			title="The last twelve months"
			note="{f.number(all.length)} orders were delivered."
		>
			<FigureSwitch
				label="What the chart shows"
				bind:selected={shown}
				figures={[
					{
						key: 'days',
						label: 'From order to delivery',
						value: usual === null ? null : days(usual),
						note: 'Half of them were quicker'
					},
					{
						key: 'hours',
						label: 'Hours against the plan',
						value: more === null ? null : f.change(more),
						note: more !== null && more > 0 ? 'More work than planned' : undefined,
						tone: more !== null && more > 0.1 ? 'warning' : 'neutral'
					},
					{
						key: 'time',
						label: 'On time',
						value: onTime === null ? null : f.percent(onTime),
						note: `${f.number(late)} were late`
					}
				]}
			>
				{#snippet children(which)}
					{#if which === 'days'}
						<LineChart
							label="Days from order to delivery for each month"
							{points}
							unit="days"
							series={[
								{
									label: 'Usual in the month',
									values: year.map((m) => middle(m.of.map((o) => o.days)))
								},
								{ label: 'Usual in the year', values: year.map(() => usual) }
							]}
						/>
					{:else if which === 'hours'}
						<BarChart
							label="Hours for each month"
							{points}
							unit="h"
							series={[
								{ label: 'Worked', values: year.map((m) => hours(m.of, 'hours')) },
								{ label: 'Planned', values: year.map((m) => hours(m.of, 'planned')) }
							]}
						/>
					{:else}
						<BarChart
							label="Share that was on time for each month"
							{points}
							kind="percent"
							series={[{ label: 'On time', values: year.map((m) => share(m.of, inTime)) }]}
						/>
					{/if}
				{/snippet}
			</FigureSwitch>
		</Card>
		<Card title="How often how long" note="The mark is the one in the middle.">
			<Distribution
				label="Days an order took"
				unit="days"
				buckets={bucketsOf(
					all.map((o) => o.days),
					10
				)}
				value={usual && Math.round(usual)}
			/>
		</Card>
		<Card title="A usual order, step by step" note="When each step begins and ends.">
			<RangeBars rows={stepByStep(all)} unit="days" digits={0} />
		</Card>
		<Card
			wide
			title="What takes how long"
			note="From the quickest to the slowest. The mark is the usual one."
		>
			<RangeBars rows={byThing(all)} unit="days" digits={0} />
		</Card>
		<Card flush wide title="Those that took longest">
			<ShortList rows={slowest} allHref="/workshop/orders" />
		</Card>
	</PageBody>
{/snippet}

<Page>
	<PageHeader title="How long it takes" />
	{#if orders.error && !orders.hasData}
		<PageBody><Failed error={orders.error} onretry={() => orders.refresh()} /></PageBody>
	{:else}
		<Skeleton on={!orders.hasData} sample={cards}>{@render cards()}</Skeleton>
	{/if}
</Page>
