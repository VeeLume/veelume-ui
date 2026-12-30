<script lang="ts">
	import { Card, Figure, Figures, ShareBar, StackedBar, getKitContext } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { month } from '$lib/gallery/workshop';

	const kit = getKitContext();
	const f = $derived(kit.format);
</script>

<Page
	title="Figures"
	intro="A number that matters, with what it counts above it and what to make of it below. It stands out by its size, so several share one strip instead of having a card each."
>
	<Case
		title="Three in a strip"
		note="What to make of a number is said in words, never by a colour or an arrow alone."
		frame={false}
	>
		<Card title="December">
			<Figures>
				<Figure
					label="Revenue"
					value={f.money(month.revenue, 'EUR', 0)}
					note="{f.money(month.change, 'EUR', 0)} more than in November"
					tone="success"
				/>
				<Figure
					label="Open orders"
					value={f.number(month.open)}
					note="{month.late} are late"
					tone="destructive"
				/>
				<Figure
					label="Hours booked"
					value={f.number(month.booked)}
					note="{month.hours - month.booked} are left"
				/>
			</Figures>
		</Card>
	</Case>

	<Case
		title="No number yet"
		note="The reason stands where the number would, and the notes beside it stay level."
		frame={false}
	>
		<Card title="January">
			<Figures>
				<Figure
					label="Revenue"
					value={null}
					missing="No invoice yet"
					note="The first is due on the 8th"
				/>
				<Figure label="Goal" value={null} />
				<Figure label="Open orders" value={f.number(0)} note="Nothing is planned" />
			</Figures>
		</Card>
	</Case>

	<Case
		title="With a bar, and leading somewhere"
		note="The middle one is a link. All of it can be pressed."
		frame={false}
	>
		<Card title="This year">
			<Figures>
				<Figure label="Hours booked" value={f.number(3120)}>
					<ShareBar value={3120} total={4000} label="Hours booked" text="of {f.number(4000)}" />
				</Figure>
				<Figure
					label="Orders"
					value={f.number(208)}
					note="Show them"
					tone="primary"
					href="/gallery/list"
				/>
				<Figure label="Materials" value={f.money(48210, 'EUR', 0)}>
					<StackedBar
						label="Materials"
						legend={false}
						parts={[
							{ key: 'g', label: 'Glass', value: 6200, tone: 'hue-glass' },
							{ key: 'w', label: 'Wood', value: 34010, tone: 'hue-wood' },
							{ key: 'f', label: 'Fabric', value: 8000, tone: 'hue-fabric' }
						]}
					/>
				</Figure>
			</Figures>
		</Card>
	</Case>

	<Case
		title="Long ones, and seven of them"
		note="As many in a row as have room, two on a phone. A long number is written smaller, never cut."
		frame={false}
	>
		<Card title="All years">
			<Figures>
				<Figure label="Revenue since the workshop opened in 1987" value={f.money(128403911.5)} />
				<Figure
					label="Change"
					value={f.change(-0.034, 1)}
					note="Against last year"
					tone="warning"
				/>
				<Figure label="Share of repairs" value={f.percent(0.18)} />
				<Figure label="Wood used" value={f.amount(18420, 'm')} />
				<Figure label="Average order" value={f.duration(1000 * 3600 * 52)} />
				<Figure label="Customers" value={f.number(1904)} />
				<Figure label="Last order" value={f.age(Date.now() - 1000 * 60 * 14)} />
			</Figures>
		</Card>
	</Case>
</Page>
