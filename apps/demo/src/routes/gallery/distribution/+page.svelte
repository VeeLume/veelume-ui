<script lang="ts">
	import { Distribution, HeatGrid, bucketsOf } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { hours, taken, took, weekdays } from '$lib/gallery/figures';

	let day = $state(1);
	let hour = $state(3);
</script>

<Page
	title="How it spreads"
	intro="Not how much it was, but where it gathers: which values come up often, and at which times."
>
	<Case
		title="How often which value"
		note="The numbers stand at the borders of the bars. The mark shows whether one of them is unusual."
	>
		<Distribution label="Days an order took" unit="days" buckets={bucketsOf(took, 14)} value={23} />
	</Case>

	<Case
		title="Whole values"
		note="Days or pieces are never split into halves. With a bar for each, its name stands below it."
	>
		<Distribution
			label="Days until a delivery was here"
			unit="days"
			buckets={bucketsOf([7, 8, 8, 8, 9, 9, 9, 9, 9, 10, 10, 11, 15])}
			value={9}
			height={90}
		/>
	</Case>

	<Case title="Without a mark, and with one at the end" note="The words of the mark stay inside.">
		<div class="grid gap-6 sm:grid-cols-2">
			<Distribution label="Days an order took" buckets={bucketsOf(took, 8)} height={90} />
			<Distribution
				label="Days an order took"
				unit="days"
				buckets={bucketsOf(took, 8)}
				value={35}
				height={90}
			/>
		</div>
	</Case>

	<Case
		title="Two things at once"
		note="Orders by weekday and hour. The more, the further from the ground. Saturday afternoon is closed, which is not the same as zero."
	>
		<HeatGrid
			label="Orders by weekday and hour"
			rows={weekdays.map((d) => d.label)}
			columns={hours}
			values={taken}
			totals
			detail={(r, c) => (taken[r][c] === null ? 'Closed' : undefined)}
		/>
	</Case>

	<Case
		title="Press a cell"
		note="When a cell leads to something, what is shown is marked at the edge: the column, the row or both."
	>
		<HeatGrid
			label="Orders by weekday and hour"
			rows={weekdays.map((d) => d.label)}
			columns={hours}
			values={taken}
			picked={{ column: hour, row: day }}
			onpick={(row, column) => ((day = row), (hour = column))}
		/>
	</Case>

	<Case title="Without sums" note="Averages do not add up.">
		<HeatGrid
			label="Average order by weekday and hour"
			kind="money"
			digits={0}
			rows={weekdays.slice(0, 3).map((d) => d.title)}
			columns={hours}
			values={taken.slice(0, 3).map((r) => r.map((v) => (v === null ? null : v * 61)))}
		/>
	</Case>

	<Case title="Nothing" note="With the reason, where there is one.">
		<div class="grid gap-6 sm:grid-cols-2">
			<Distribution label="Days an order took" buckets={[]} height={60} />
			<HeatGrid
				label="Orders by weekday and hour"
				rows={['Mon']}
				columns={hours}
				values={[]}
				empty="The shop has not opened yet"
			/>
		</div>
	</Case>
</Page>
