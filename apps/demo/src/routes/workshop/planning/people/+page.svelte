<script lang="ts">
	/** Who has how much to do in which week, and what is not planned at all. */
	import {
		BarChart,
		Card,
		Failed,
		HeatGrid,
		Page,
		PageBody,
		PageHeader,
		Select,
		ShareBars,
		ShortList,
		Skeleton,
		StackedBar,
		createBrowseState,
		getKitContext
	} from '@veelume/ui';
	import { weekHours } from '$lib/workshop/house.svelte';
	import {
		WEEKS,
		hoursOf,
		isAway,
		leftOf,
		missing,
		mondays,
		partsOf,
		roomIn,
		standing,
		sum,
		type Part
	} from '$lib/workshop/load';
	import { PEOPLE, isLate, seed } from '$lib/workshop/orders';
	import { orderHref, orders } from '$lib/workshop/store.svelte';

	void orders.prefetch();
	/** Stands in for the orders until they are there. */
	const held = $derived(orders.hasData ? orders.all : seed());

	const kit = getKitContext();
	const f = $derived(kit.format);
	const hours = (n: number) => f.amount(Math.round(n), 'h');

	const weeks = mondays();
	const dayOf = (w: string) => f.date(w, { day: 'numeric', month: 'short' });
	const browse = createBrowseState({
		week: { kind: 'one', default: weeks[0], narrows: false, history: 'replace' }
	});
	const week = $derived(Math.max(0, weeks.indexOf(browse.values.week)));
	const pick = (i: number) => browse.set('week', weeks[i]);

	const parts = $derived(partsOf(held).filter((p) => p.week < WEEKS));
	const grid = $derived(hoursOf(parts));
	/** Of the rounded hours, so that it is what the grid adds up to. */
	const together = $derived(weeks.map((_, w) => grid.reduce((n, row) => n + (row[w] ?? 0), 0)));
	const inWeek = $derived(parts.filter((p) => p.week === week));
	const points = $derived(
		weeks.map((w) => ({
			label: dayOf(w),
			title: `Week from ${f.date(w, { day: 'numeric', month: 'long' })}`
		}))
	);

	const people = $derived(
		PEOPLE.map((who, i) => {
			const n = grid[i][week];
			return {
				key: who,
				label: who,
				value: n,
				total: weekHours(),
				text: `${f.number(n ?? 0)} of ${hours(weekHours())}`,
				missing: 'Away',
				tone: (n ?? 0) > weekHours() || (n && isAway(who, week)) ? ('warning' as const) : undefined
			};
		})
	);
	const work = $derived(
		[...Map.groupBy(inWeek, (p: Part) => p.order)]
			.map(([o, of]) => ({ o, of, hours: sum(of) }))
			.sort((a, b) => b.hours - a.hours)
			.map(({ o, of, hours: n }) => ({
				key: o.id,
				title: o.title,
				subtitle: f.list(of.map((p) => p.who)),
				badge: isLate(o) ? { label: 'Late', tone: 'destructive' as const } : undefined,
				trailing: hours(n),
				href: orderHref(o.id, 'overview', '')
			}))
	);

	/** The largest things somebody does in a week, for the card at the cell. */
	const doing = (row: number, column: number) => {
		const own = parts
			.filter((p) => p.who === PEOPLE[row] && p.week === column)
			.sort((a, b) => b.hours - a.hours);
		if (isAway(PEOPLE[row], column)) return 'Away';
		return own.length ? f.list(own.map((p) => p.order.title)) : undefined;
	};

	const all = $derived(standing(held));
	const loose = $derived(
		held.filter(missing).map((o) => ({
			key: o.id,
			title: o.title,
			subtitle: missing(o)!,
			trailing: hours(leftOf(o)),
			href: orderHref(o.id, 'overview', '')
		}))
	);
</script>

{#snippet cards()}
	<PageBody cards>
		<Card
			wide
			title="Hours in the coming weeks"
			note="What is left of every order, spread over the weeks until it is due. Press a week to see it below."
		>
			<HeatGrid
				label="Hours for each person and week"
				rows={PEOPLE}
				columns={points.map((p) => p.label)}
				values={grid}
				unit="h"
				totals
				detail={doing}
				onpick={(_, column) => pick(column)}
				picked={{ column: week }}
			/>
		</Card>
		<Card title="Everybody in one week">
			{#snippet end()}
				<Select
					label="Week"
					value={weeks[week]}
					onchange={(w) => pick(weeks.indexOf(w))}
					options={weeks.map((w) => ({ value: w, label: `From ${dayOf(w)}` }))}
				/>
			{/snippet}
			<ShareBars rows={people} />
		</Card>
		<Card flush title="What they work on then" note="{hours(together[week])} together.">
			<ShortList rows={work} empty="Nothing is planned for this week" />
		</Card>
		<Card title="Everybody together" note="The line is how many hours there are.">
			<BarChart
				label="Hours of everybody for each week"
				{points}
				unit="h"
				series={[
					{ label: 'To do', values: together },
					{ label: 'There are', values: weeks.map((_, i) => roomIn(i)) }
				]}
				onpick={pick}
			/>
		</Card>
		<Card title="What is left of all orders">
			<StackedBar
				label="Hours left"
				format={hours}
				parts={[
					{ key: 'late', label: 'Late', value: all.late, tone: 'destructive' },
					{ key: 'planned', label: 'Planned', value: all.planned, tone: 'primary' },
					{ key: 'loose', label: 'Not planned', value: all.loose, tone: 'warning' }
				]}
			/>
		</Card>
		<Card flush wide title="Not planned yet" note="They are missing in the weeks above.">
			<ShortList rows={loose} empty="Every order has a date and somebody on it" />
		</Card>
	</PageBody>
{/snippet}

<Page>
	<PageHeader title="Who is busy" />
	{#if orders.error && !orders.hasData}
		<PageBody><Failed error={orders.error} onretry={() => orders.refresh()} /></PageBody>
	{:else}
		<Skeleton on={!orders.hasData} sample={cards}>{@render cards()}</Skeleton>
	{/if}
</Page>
