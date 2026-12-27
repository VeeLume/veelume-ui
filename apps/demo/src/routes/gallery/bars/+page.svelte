<script lang="ts">
	import {
		Card,
		NumberInput,
		RangeAxis,
		RangeBar,
		RangeBars,
		ShareBar,
		ShareBars,
		ShortList,
		StackedBar,
		StepProgress,
		getKitContext,
		type BarPart,
		type Row,
		type Scale
	} from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { low, prices, steps } from '$lib/gallery/workshop';

	const kit = getKitContext();
	const f = $derived(kit.format);
	const euros = (v: number) =>
		kit.format.number(v, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

	const parts: BarPart[] = [
		{ key: 'glass', label: 'Glass', value: 6200, tone: 'hue-glass' },
		{ key: 'wood', label: 'Wood', value: 34010, tone: 'hue-wood' },
		{ key: 'fabric', label: 'Fabric', value: 8000, tone: 'hue-fabric' }
	];
	const states: BarPart[] = [
		{ key: 'ready', label: 'Ready', value: 9, tone: 'success' },
		{ key: 'work', label: 'In progress', value: 14, tone: 'info' },
		{ key: 'wait', label: 'Waiting', value: 4, tone: 'warning' },
		{ key: 'late', label: 'Late', value: 1, tone: 'destructive' },
		{ key: 'gone', label: 'Called off', value: 0, tone: 'neutral' }
	];

	const plain: Scale = { min: 0, max: 250, ticks: [0, 50, 100, 150, 200, 250] };
	const weights: Scale = {
		min: 1,
		max: 100_000,
		log: true,
		ticks: [1, 10, 100, 1000, 10_000, 100_000]
	};
	const usual = prices.map((p) => ({ ...p, label: p.name, mark: p.usual }));
	const things = [
		{ key: 'screw', label: 'A box of screws', from: 2, to: 9, mark: 4 },
		{ key: 'board', label: 'A board', from: 40, to: 60, mark: 52 },
		{ key: 'desk', label: 'A desk', from: 900, to: 5200, mark: 1800 },
		{ key: 'lorry', label: 'A lorry load', from: 14_000, to: 90_000, mark: 31_000 },
		{ key: 'one', label: 'One value', from: 100, to: 100 },
		{ key: 'heavy', label: 'Too heavy', from: 200_000, to: 400_000 }
	];

	const orders: (Row & { at: number; part: number })[] = [
		{ key: '1', title: 'Shelves for Marsh', at: 4, part: 0.5 },
		{ key: '2', title: 'Table for Lindqvist', at: 1, part: 0 },
		{ key: '3', title: 'Doors for Okafor', at: 6, part: 0 }
	];

	const booked = $derived([
		{ key: 'a', label: 'Drawing', value: 21, total: 40, text: `21 of ${f.amount(40, 'h')}` },
		{
			key: 'b',
			label: 'Machines and everything around them',
			value: 52,
			total: 40,
			text: `52 of ${f.amount(40, 'h')}`,
			tone: 'warning' as const
		},
		{ key: 'c', label: 'Finishing', value: 0.25, href: '/gallery/bars' },
		{ key: 'd', label: 'Delivery', value: null, missing: 'Away' }
	]);

	let step = $state(2);
</script>

<Page
	title="Bars"
	intro="Small bars beside the numbers they belong to. They show how things are; work that is running right now has Progress."
>
	<Case
		title="How much of a whole"
		note="Past the whole the bar is full and the words say how far. Longer words need the same room in every row, as in the second group, so that the bars end level."
	>
		<div class="grid max-w-sm gap-2">
			<ShareBar value={312} total={400} label="Hours booked" />
			<ShareBar value={0.04} label="Repairs" />
			<ShareBar value={0} label="Nothing yet" />
			<ShareBar value={480} total={400} label="Over the plan" tone="warning" />
			<ShareBar value={0.6} label="Without words" text="" tone="hue-wood" />
		</div>
		<div class="mt-6 grid max-w-sm gap-2">
			<ShareBar
				value={12}
				total={40}
				label="Oak"
				text="12 of 40 shelves"
				textWidth="7rem"
				tone="success"
			/>
			<ShareBar
				value={3}
				total={9}
				label="Pine"
				text="3 of 9 shelves"
				textWidth="7rem"
				tone="success"
			/>
			<ShareBar value={null} label="Ash" missing="Not counted" textWidth="7rem" />
		</div>
	</Case>

	<Case
		title="Several by name"
		note="Names, bars and words stand in columns, so all bars begin and end at the same places. A name can lead somewhere. With little room, as on the right, a bar stands under its name."
	>
		<div class="grid gap-8 sm:grid-cols-[2fr_1fr]">
			<ShareBars rows={booked} />
			<ShareBars rows={booked} />
		</div>
	</Case>

	<Case title="In the rows of a list" frame={false}>
		<Card title="Running low" flush class="max-w-lg">
			<ShortList rows={low.map((m) => ({ key: m.key, title: m.name, m }))}>
				{#snippet row({ title, m })}
					<span class="min-w-0 flex-1 truncate">{title}</span>
					<ShareBar
						value={m.left}
						total={m.enough}
						label={title}
						text={f.amount(m.left, m.unit)}
						tone="warning"
						class="w-36"
					/>
				{/snippet}
			</ShortList>
		</Card>
	</Case>

	<Case
		title="What a whole is made of"
		note="Every part is named and counted below, since a colour alone does not say which one it is. A part of nothing has no place in the bar. The first uses the app's own three colours, the second the status colours."
	>
		<div class="grid gap-6">
			<StackedBar label="Materials" {parts} format={(v) => f.money(v)} />
			<StackedBar label="Orders" parts={states} />
		</div>
	</Case>

	<Case
		title="With something left over"
		note="Given a total, what the parts leave is named as well. Parts that come to more than the total simply fill the bar."
	>
		<div class="grid gap-6">
			<StackedBar label="Shelves" parts={states.slice(0, 2)} total={40} rest="Not started" />
			<StackedBar label="Shelves" parts={states.slice(0, 1)} total={400} />
			<StackedBar label="Too many" parts={states.slice(0, 2)} total={10} />
			<StackedBar label="Nothing" parts={[]} />
		</div>
	</Case>

	<Case
		title="From the smallest to the largest"
		note="All bars share one scale, and its values stand once above them. The mark is the usual price, written at the end. Without a scale of its own it goes from zero to the largest value. With little room, as on the right, a bar stands under its name."
	>
		<div class="grid gap-8 sm:grid-cols-[2fr_1fr]">
			<RangeBars kind="money" digits={0} rows={usual} />
			<RangeBars kind="money" digits={0} rows={usual} />
		</div>
	</Case>

	<Case
		title="On a scale by tens"
		note="For values from a handful to tens of thousands: each step is ten times the last, or the small ones would all sit at the left edge. The last two rows are a single value and one that lies outside the scale."
	>
		<RangeBars scale={weights} rows={things} />
	</Case>

	<Case
		title="In the rows of a list"
		note="Each row draws its own bar, and the axis stands in the same column above them."
		frame={false}
	>
		<Card title="Prices" flush class="max-w-lg">
			{#snippet end()}<RangeAxis scale={plain} format={euros} class="w-48" />{/snippet}
			<ShortList rows={prices.map((p) => ({ key: p.key, title: p.name, p }))}>
				{#snippet row({ title, p })}
					<span class="min-w-0 flex-1 truncate">{title}</span>
					<RangeBar
						scale={plain}
						from={p.from}
						to={p.to}
						mark={p.usual}
						label={title}
						format={euros}
						class="w-48"
					/>
				{/snippet}
			</ShortList>
		</Card>
	</Case>

	<Case
		title="How far something has come"
		note="Steps before the current one are full, and it fills as far as it is. With no room for all names, only the current one is named: make the window narrow, or look at the one on the right."
	>
		<div class="grid gap-6">
			<label class="flex items-center gap-2 text-sm">
				Steps done
				<NumberInput
					value={step}
					onchange={(v) => (step = Math.min(6, Math.max(0, Math.round(v ?? 0))))}
					class="w-24"
				/>
			</label>
			<StepProgress {steps} current={step} part={0.4} label="Kitchen for the Harlows" />
			<div class="grid gap-6 sm:grid-cols-[2fr_1fr]">
				<StepProgress
					label="Regular customer"
					current={1}
					part={0.7}
					tone="success"
					steps={[
						{ label: 'New', detail: '0 orders' },
						{ label: 'Known', detail: '3 orders' },
						{ label: 'Regular, with a name too long for it', detail: '10 orders' },
						{ label: 'Friend of the house', detail: '25 orders' }
					]}
				/>
				<StepProgress {steps} current={step} part={0.4} label="Kitchen for the Harlows" />
			</div>
		</div>
	</Case>

	<Case
		title="Steps in the rows of a list"
		note="The bar alone; its place in words is there for a screen reader."
		frame={false}
	>
		<Card title="Due this week" flush class="max-w-lg">
			<ShortList rows={orders}>
				{#snippet row(o)}
					<span class="min-w-0 flex-1 truncate">{o.title}</span>
					<StepProgress
						{steps}
						current={o.at}
						part={o.part}
						label={o.title}
						names={false}
						class="w-36"
					/>
				{/snippet}
			</ShortList>
		</Card>
	</Case>
</Page>
