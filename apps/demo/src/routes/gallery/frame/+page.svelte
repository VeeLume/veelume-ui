<script lang="ts">
	/** The workshop's overview: every surface part in the place it is made for. */
	import {
		Card,
		Figure,
		Figures,
		LeadCard,
		PageBody,
		Page,
		PageHeader,
		ShareBar,
		ShortList,
		StackedBar,
		StepProgress,
		getKitContext
	} from '@veelume/ui';
	import { low, month, orders, root, steps } from '$lib/gallery/workshop';

	const kit = getKitContext();
	const f = $derived(kit.format);

	const tries = [
		{
			href: `${root}/stock/suppliers`,
			title: 'Sub pages',
			subtitle: 'In the sidebar, behind its icon once folded, and under the title on a phone'
		},
		{
			href: `${root}/stock/suppliers/fenner`,
			title: 'A record with three views',
			subtitle: 'Beside its list. On a phone the views take the bottom bar over'
		},
		{
			href: `${root}/stock/suppliers/elm/deliveries`,
			title: 'A record with six views',
			subtitle: 'One more than a phone has room for'
		},
		{
			href: `${root}/stock/materials/oak`,
			title: 'A record that is a page of its own',
			subtitle: 'The way back is there at every width'
		},
		{
			href: `${root}/orders`,
			title: 'Views of a page, and a year',
			subtitle: 'A list and its figures, for the year beside the title'
		},
		{
			href: `${root}/settings`,
			title: 'Settings',
			subtitle: 'One page of ordinary width and one that uses all of it'
		},
		{
			href: `${root}/stock/prices`,
			title: 'A page that failed',
			subtitle: 'Customers, Reports and Stocktake show the other empty pages'
		}
	].map((t) => ({ ...t, key: t.href }));

	const due = $derived(
		orders
			.filter((o) => !o.done)
			.map((o, i) => ({ key: o.id, title: o.what, href: `${root}/orders`, due: o.due, at: 4 - i }))
	);
</script>

<Page>
	<PageHeader title="Overview" />
	<PageBody cards>
		<LeadCard
			about="Next to finish"
			title="Benches, set of 12"
			icon="tools"
			action={{ label: 'Open order', href: `${root}/orders` }}
		>
			<p>It is due on {f.date('2027-01-08')}, and only the oil is missing.</p>
			<StepProgress {steps} current={4} part={0.3} label="Benches, set of 12" class="mt-2" />
		</LeadCard>

		<Card title="December" wide>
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
					href="{root}/orders"
				/>
				<Figure label="Hours booked" value={f.number(month.booked)}>
					<ShareBar
						value={month.booked}
						total={month.hours}
						label="Hours booked"
						text="of {f.number(month.hours)}"
					/>
				</Figure>
			</Figures>
		</Card>

		<Card
			title="Running low"
			action={{ label: 'All materials', href: `${root}/stock/materials` }}
			flush
		>
			<ShortList
				rows={low.map((m) => ({
					key: m.key,
					title: m.name,
					href: `${root}/stock/materials/oak`,
					m
				}))}
			>
				{#snippet row({ title, m })}
					<span class="min-w-0 flex-1 truncate">{title}</span>
					<ShareBar
						value={m.left}
						total={m.enough}
						label={title}
						text={f.amount(m.left, m.unit)}
						tone="warning"
						class="w-32"
					/>
				{/snippet}
			</ShortList>
		</Card>

		<Card title="Due next" action={{ label: 'All orders', href: `${root}/orders` }} flush>
			<ShortList rows={due}>
				{#snippet row(o)}
					<span class="min-w-0 flex-1">
						<span class="block truncate">{o.title}</span>
						<span class="block text-xs text-muted-foreground">{f.date(o.due, 'weekday')}</span>
					</span>
					<StepProgress {steps} current={o.at} label={o.title} names={false} class="w-32" />
				{/snippet}
			</ShortList>
		</Card>

		<Card title="Spent on materials" note="This year">
			<StackedBar
				label="Spent on materials"
				format={(v) => f.money(v, 'EUR', 0)}
				parts={[
					{ key: 'glass', label: 'Glass', value: 6200, tone: 'hue-glass' },
					{ key: 'wood', label: 'Wood', value: 34010, tone: 'hue-wood' },
					{ key: 'fabric', label: 'Fabric', value: 8000, tone: 'hue-fabric' }
				]}
			/>
		</Card>

		<Card title="Try these" flush><ShortList rows={tries} limit={3} /></Card>
	</PageBody>
</Page>
