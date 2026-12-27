<script lang="ts">
	import {
		BarChart,
		Button,
		Card,
		Figure,
		Figures,
		LineChart,
		Skeleton,
		Sparkline,
		getKitContext
	} from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { days, months, sales, weekdays } from '$lib/gallery/figures';

	const kit = getKitContext();
	const f = $derived(kit.format);
	const week = [1240, 980, 1130, 1460, 2210, 2680];
	const usual = [1180, 1150, 1090, 1240, 1980, 2890];
	const gap = [120, -340, 60, null, 410, -180];

	const year = $derived(
		days.map((d) => ({
			label: f.date(d.day, { month: 'short' }),
			title: f.date(d.day, 'full')
		}))
	);
	const last = $derived(days.slice(-28));
	let picked = $state<number | null>(null);
	let waiting = $state(false);
</script>

{#snippet chart()}
	<BarChart
		label="Sales per weekday"
		kind="money"
		points={weekdays}
		series={[{ label: 'Sales', values: week }]}
		height={120}
	/>
{/snippet}

<Page
	title="Charts"
	intro="How something went, and how it compares. The thing itself wears the accent, what it is compared with is grey and dashed. Point at a place, tap it, or reach the chart with Tab and use the arrow keys."
>
	<Case
		title="Bars"
		note="Amounts side by side. The scale has round numbers and always begins at zero."
	>
		<BarChart
			label="Sales per weekday"
			kind="money"
			digits={0}
			points={weekdays}
			series={[{ label: 'Sales', values: week }]}
		/>
	</Case>

	<Case
		title="Bars and what is usual"
		note="From two series on there is a legend. The line keeps clear of the bars it crosses."
	>
		<BarChart
			label="Sales per weekday against an average week"
			kind="money"
			digits={0}
			points={weekdays}
			series={[
				{ label: 'Last week', values: week },
				{ label: 'An average week', values: usual }
			]}
		/>
	</Case>

	<Case
		title="Lines"
		note="The year is not over, so the line ends in September instead of falling to zero."
	>
		<LineChart
			label="Sales per month"
			kind="money"
			digits={0}
			points={months}
			series={[
				{ label: '2026', values: sales.thisYear },
				{ label: '2025', values: sales.lastYear },
				{ label: '2024', values: sales.before }
			]}
		/>
	</Case>

	<Case
		title="Many places"
		note="Every day of a year. Two weeks have no value: the line breaks there, because drawn across it would claim one."
	>
		<LineChart
			label="Hours booked per day"
			unit="h"
			points={year}
			series={[{ label: 'Hours', values: days.map((d) => d.hours) }]}
		/>
	</Case>

	<Case title="Above and below" note="A value that is not there says so. It is not zero.">
		<BarChart
			label="Difference to an average week"
			kind="money"
			points={weekdays}
			series={[{ label: 'Difference', values: gap }]}
		/>
	</Case>

	<Case
		title="Leading somewhere"
		note="A bar can be pressed, or Enter on it. {picked === null
			? 'Nothing was pressed yet.'
			: `Pressed: ${weekdays[picked].title}.`}"
	>
		<BarChart
			label="Orders per weekday"
			points={weekdays}
			series={[{ label: 'Orders', values: [3, 1, 2, 2, 4, 5] }]}
			height={120}
			onpick={(i) => (picked = i)}
		/>
	</Case>

	<Case
		title="Beside a number"
		note="Without a scale, because the number says the value. The last one is a link as a whole."
		frame={false}
	>
		<Card title="The last four weeks">
			<Figures>
				<Figure label="Hours yesterday" value={f.amount(last[27].hours ?? 0, 'h')}>
					<Sparkline
						label="Hours per day"
						unit="h"
						points={last.map((d) => f.date(d.day))}
						values={last.map((d) => d.hours)}
					/>
				</Figure>
				<Figure label="Profit in September" value={f.money(2140, 'EUR', 0)}>
					<Sparkline
						label="Profit per month"
						kind="money"
						digits={0}
						points={months.slice(0, 9)}
						values={[900, 300, -700, -1200, 200, 800, 1700, 1500, 2140]}
					/>
				</Figure>
				<Figure label="Orders" value={f.number(208)} href="/gallery/list">
					<Sparkline
						label="Orders per month"
						points={months}
						values={[12, 14, 13, 19, 18, 17, 21, 16, 20, 22, 19, 17]}
					/>
				</Figure>
			</Figures>
		</Card>
	</Case>

	<Case title="Little or nothing" note="One value, only zeros, and none at all, with its reason.">
		<div class="grid gap-6 sm:grid-cols-3">
			<LineChart
				label="Sales in January"
				kind="money"
				points={['Jan']}
				series={[{ label: 'Sales', values: [18200] }]}
				height={100}
			/>
			<BarChart
				label="Complaints per weekday"
				points={weekdays}
				series={[{ label: 'Complaints', values: [0, 0, 0, 0, 0, 0] }]}
				height={100}
			/>
			<LineChart
				label="Sales in January"
				points={months}
				series={[{ label: 'Sales', values: [] }]}
				height={100}
				empty="No invoice yet"
			/>
		</div>
	</Case>

	<Case title="Other numbers" note="Time is not counted in tens, and orders not in halves.">
		<div class="grid gap-6 sm:grid-cols-2">
			<BarChart
				label="Time at the saw"
				kind="duration"
				points={weekdays}
				series={[{ label: 'Time', values: [52, 95, 40, 128, 75, 30].map((n) => n * 60_000) }]}
				height={120}
			/>
			<LineChart
				label="Share of offcuts"
				kind="percent"
				digits={1}
				points={months}
				series={[{ label: 'Share', values: [0.041, 0.038, 0.044, 0.035, 0.031, 0.033, 0.027] }]}
				height={120}
			/>
			<BarChart
				label="Turnover of the region"
				kind="money"
				digits={0}
				points={months}
				series={[{ label: 'Turnover', values: sales.lastYear.map((v) => v * 140) }]}
				height={120}
			/>
			<BarChart
				label="Names that are too long"
				points={['Reception desks', 'Window frames', 'Benches', 'Library shelves', 'Walnut tables']}
				series={[{ label: 'Orders', values: [4, 9, 12, 3, 6] }]}
				height={120}
			/>
		</div>
	</Case>

	<Case title="Loading" note="The shape of a chart, without its words and colours.">
		<Button variant="secondary" class="mb-4" onclick={() => (waiting = !waiting)}
			>{waiting ? 'Show the chart' : 'Show it loading'}</Button
		>
		<Skeleton on={waiting} sample={chart}>{@render chart()}</Skeleton>
	</Case>
</Page>
