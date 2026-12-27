<script lang="ts">
	import {
		BarChart,
		Card,
		Facts,
		Figure,
		Figures,
		LeadCard,
		PageBody,
		Section,
		Segmented,
		ShortList,
		StepProgress,
		Surface,
		getKitContext,
		type Row,
		type Fact
	} from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { low, steps } from '$lib/gallery/workshop';

	const kit = getKitContext();
	const nothing = () => {};

	const materials = $derived(
		low.map((m) => ({
			key: m.key,
			title: m.name,
			trailing: kit.format.amount(m.left, m.unit),
			href: '/gallery/card'
		}))
	);
	const orders: Row[] = [
		{
			key: '1',
			title: 'Shelves for Marsh',
			subtitle: 'Tuesday',
			badge: { label: 'Ready', tone: 'success' }
		},
		{
			key: '2',
			title: 'Table for Lindqvist',
			subtitle: 'Wednesday',
			badge: { label: 'Late', tone: 'destructive' }
		},
		{
			key: '3',
			title: 'Doors, frames and a very long name that has to be cut off somewhere for Okafor',
			subtitle: 'Friday, together with everything else that is still to be delivered this week',
			trailing: '14',
			badge: { label: 'Waiting for wood', tone: 'warning' }
		}
	];
	const many: Row[] = Array.from({ length: 24 }, (_, i) => ({
		key: String(i),
		title: `Delivery ${i + 1}`
	}));
	const dated = $derived(
		many.map((r, i) => ({ ...r, trailing: kit.format.date(Date.UTC(2026, 11, 20 - i)) }))
	);

	let span = $state('month');
	let picked = $state('');
	let busy = $state(false);

	const photo =
		'data:image/svg+xml,' +
		encodeURIComponent(
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 176 120" preserveAspectRatio="xMidYMid slice"><rect width="176" height="120" fill="#d9b98c"/><g stroke="#b98d57" stroke-width="3" fill="none"><path d="M0 20q60 14 176-4M0 48q80 18 176 0M0 76q70-16 176 4M0 104q90 12 176-6"/><ellipse cx="104" cy="62" rx="16" ry="6"/></g></svg>'
		);

	const facts: Fact[] = [
		{ label: 'Customer', value: 'Harbour School', href: '/gallery/list' },
		{ label: 'Status', badge: { label: 'Late', tone: 'destructive' } },
		{ label: 'Due', value: '8 Jan 2027' },
		{ label: 'Delivered', value: null },
		{
			label: 'Price',
			value: '911,80 €',
			explain: [
				{ label: 'Boards', value: '539,00 €' },
				{ label: 'Work', value: '372,80 €' },
				{ label: 'Together', value: '911,80 €', as: 'sum' }
			]
		},
		{ label: 'Number', value: 'WS-2026-1045', mono: true },
		{
			label: 'Where it goes',
			value: 'The assembly hall on the second floor, through the yard since the lift is too short'
		}
	];
</script>

<Page
	title="Cards"
	intro="Every group on a page has the same look: raised, a thin outline, 8 px corners. What matters more stands out by its size, and one card on a page may have a tint. Cards never sit inside cards."
>
	<Case
		title="A card"
		note="A title, a sentence under it if it needs one, and a quiet way on at its end."
		frame={false}
	>
		<div class="grid gap-(--gap) sm:grid-cols-2">
			<Card title="December" note="Until yesterday evening">
				<Figures>
					<Figure label="Open orders" value="17" note="2 are late" />
					<Figure label="Revenue" value={kit.format.money(24310, 'EUR', 0)} />
				</Figures>
			</Card>
			<Card title="Running low" action={{ label: 'All materials', href: '/gallery/card' }} flush>
				<ShortList rows={materials} />
			</Card>
			<Card
				title="A title that is longer than the card is wide goes on in a second line"
				action={{ label: 'All of them', onclick: nothing }}
			>
				<p>The action keeps its place.</p>
			</Card>
			<Card title="Hours booked">
				{#snippet end()}
					<Segmented
						options={[
							{ value: 'week', label: 'Week' },
							{ value: 'month', label: 'Month' }
						]}
						value={span}
						onchange={(v) => (span = v)}
					/>
				{/snippet}
				<p>This {span}. Something else than a button can stand at the end.</p>
			</Card>
			<Card><p>Without a title, only the space around it is left.</p></Card>
		</div>
	</Case>

	<Case
		title="The one that stands out"
		note="What to do or look at next. Its button is the page's only solid one. The picture is an icon, an image or a drawing, and moves above the text when the card is narrow."
		frame={false}
	>
		<div class="grid gap-(--gap)">
			<LeadCard
				about="Next to finish"
				title="Kitchen for the Harlows"
				icon="tools"
				action={{ label: 'Open order', onclick: nothing }}
			>
				<p>9 of 14 steps are done. It is due on {kit.format.date('2027-01-08')}.</p>
			</LeadCard>
			<LeadCard
				about="Arrived this morning"
				title="Oak boards, 24 mm"
				image={photo}
				action={{
					label: 'Book it in',
					icon: 'add',
					busy,
					onclick: () => {
						busy = true;
						setTimeout(() => (busy = false), 2000);
					}
				}}
			>
				<p>60 m from Elm Timber. The button is busy for two seconds.</p>
			</LeadCard>
			<div class="grid gap-(--gap) sm:grid-cols-2">
				<LeadCard
					wide={false}
					title="Narrow, because something is beside it"
					icon="delivery"
					action={{ label: 'Open order', onclick: nothing }}
				/>
				<LeadCard
					wide={false}
					about="With a bar"
					title="Reception desk"
					action={{ label: 'Open order', onclick: nothing }}
				>
					<StepProgress {steps} current={2} part={0.5} label="Reception desk" class="mt-2" />
				</LeadCard>
			</div>
		</div>
	</Case>

	<Case
		title="The short list"
		note="Rows of a list without its header, search and cursor. They lead somewhere, are picked, or are only read."
		frame={false}
	>
		<div class="grid items-start gap-(--gap) sm:grid-cols-2">
			<Card title="Due this week" flush>
				<ShortList rows={orders} onselect={(r) => (picked = r.title)} />
			</Card>
			<Card title="Only read" flush><ShortList rows={dated.slice(0, 3)} /></Card>
			<Card title="Late" flush><ShortList rows={[]} empty="Nothing is late" /></Card>
			<Card title="Says nothing about why it is empty" flush><ShortList rows={[]} /></Card>
		</div>
		<p class="mt-2 text-xs text-muted-foreground" aria-live="polite">
			{picked ? `Picked: ${picked}` : 'Nothing picked yet'}
		</p>
	</Case>

	<Case
		title="Show all"
		note="The first five, then the rest in place or on their own page. Six are simply shown, since the button would take the place of the sixth."
		frame={false}
	>
		<div class="grid items-start gap-(--gap) sm:grid-cols-3">
			<Card title="In place" flush><ShortList rows={dated} /></Card>
			<Card title="On their page" flush>
				<ShortList rows={dated.slice(0, 5)} total={1240} allHref="/gallery/list" />
			</Card>
			<Card title="Six" flush><ShortList rows={dated.slice(0, 6)} /></Card>
		</div>
	</Case>

	<Case
		title="Facts"
		note="What a record says about itself. In two columns where they have room, and what is missing says so. Point at the price to see how it came about."
		frame={false}
	>
		<div class="grid gap-(--gap)">
			<Card title="Order 1045"><Facts {facts} /></Card>
			<div class="max-w-xs"><Card title="In a narrow place"><Facts {facts} /></Card></div>
		</div>
	</Case>

	<Case
		title="Sections of a record"
		note="In a pane, which is a card already, the same groups stand without a box, and a line parts them."
		frame={false}
	>
		<div class="flex h-96 max-w-xl flex-col">
			<Surface.Pane>
				<Surface.PaneBody flush>
					<Section>
						<StepProgress {steps} current={2} part={0.5} label="Reception desk" />
					</Section>
					<Section title="About it" action={{ label: 'Edit', onclick: nothing }}>
						<Facts {facts} />
					</Section>
					<Section title="Materials" note="Three of them run low" flush>
						<ShortList rows={materials} />
					</Section>
				</Surface.PaneBody>
			</Surface.Pane>
		</div>
	</Case>

	<Case
		title="A page of cards"
		note="It scrolls, has the inset of a page, and puts as many cards side by side as have room. Those in the last row share its width, and a chart grows as high as its row. A card can ask for the whole row."
		frame={false}
	>
		<div class="flex h-128 flex-col overflow-hidden rounded-lg border border-border">
			<PageBody cards>
				<Card title="The whole row" wide><p>It is marked wide.</p></Card>
				<Card title="One"><p>As high as the one beside it.</p></Card>
				<Card title="Two"><p>Two lines,<br />so it is higher.</p></Card>
				<Card title="Three"><p>With nobody beside it, it has the row to itself.</p></Card>
				<Card title="The whole row again" wide><p>The next ones begin a new row.</p></Card>
				<Card title="A chart">
					<BarChart
						label="Orders taken"
						points={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}
						series={[{ label: 'Orders', values: [4, 7, 3, 8, 6] }]}
						height={120}
					/>
				</Card>
				<Card title="Much text">
					{#each ['Drawing', 'Material', 'Cutting', 'Assembly', 'Finishing', 'Delivery', 'Invoice', 'Payment', 'Letter', 'Archive', 'Photos'] as line (line)}
						<p>{line}</p>
					{/each}
				</Card>
			</PageBody>
		</div>
	</Case>
</Page>
