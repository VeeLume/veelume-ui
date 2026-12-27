<script lang="ts">
	/** Waiting: the parts themselves first, a spinner where none fits. */
	import {
		Actions,
		Age,
		Button,
		Card,
		Figure,
		Figures,
		Loading,
		PageHeader,
		Progress,
		ShareBar,
		ShortList,
		Skeleton,
		getKitContext,
		sampleRows
	} from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';

	const kit = getKitContext();
	const f = $derived(kit.format);

	let value = $state(35);
	$effect(() => {
		const id = setInterval(() => (value = value >= 100 ? 0 : value + 5), 700);
		return () => clearInterval(id);
	});

	let busy = $state(false);
	function run() {
		busy = true;
		setTimeout(() => (busy = false), 2000);
	}

	/** How long the pretended request takes. */
	let waiting = $state(false);
	let timer: ReturnType<typeof setTimeout>;
	function load(ms: number) {
		clearTimeout(timer);
		waiting = true;
		timer = setTimeout(() => (waiting = false), ms);
	}

	const orders = $derived([
		{
			key: 'a',
			title: 'Benches, set of 12',
			subtitle: f.date('2027-01-08'),
			trailing: f.money(4200)
		},
		{ key: 'b', title: 'Reception desk', subtitle: f.date('2027-01-15'), trailing: f.money(6150) },
		{ key: 'c', title: 'Library shelves', subtitle: f.date('2027-02-02'), trailing: f.money(9800) }
	]);

	const HOUR = 60 * 60_000;
	let checked = $state(Date.now() - 3 * HOUR);
	let checking = $state(false);
	function check() {
		checking = true;
		setTimeout(() => ((checking = false), (checked = Date.now())), 1500);
	}
</script>

{#snippet cards(rows: { key: string; title: string }[], figure: string | null)}
	<div class="grid gap-4 md:grid-cols-2">
		<Card title="December">
			<Figures>
				<Figure label="Open orders" value={figure} note="2 are late" />
				<Figure label="Hours booked" value={figure}>
					<ShareBar value={312} total={400} label="Hours booked" text="of 400" />
				</Figure>
			</Figures>
		</Card>
		<Card title="Due next" flush><ShortList {rows} /></Card>
	</div>
{/snippet}

<Page
	title="Loading"
	intro="What is on screen stays there while it is read again. Only a page that has nothing yet draws the bars of what is coming, and a short wait shows nothing at all."
>
	<Case
		title="Bars drawn by the real parts"
		note="The same cards, figures and rows with stand-in values. Load it and watch the lines: nothing moves when the content comes. The quick one is over before any bar would show."
		frame={false}
	>
		<div class="mb-3 flex flex-wrap gap-2">
			<Button variant="secondary" onclick={() => load(2500)}>Load slowly</Button>
			<Button variant="secondary" onclick={() => load(200)}>Load quickly</Button>
		</div>
		<Skeleton on={waiting}>
			{#snippet sample()}
				{@render cards(sampleRows(3, { subtitle: true, trailing: true }), '000')}
			{/snippet}
			{@render cards(orders, f.number(17))}
		</Skeleton>
	</Case>

	<Case title="The bars, standing still" frame={false}>
		<Skeleton on>
			{#snippet sample()}
				{@render cards(sampleRows(3, { subtitle: true, trailing: true, badge: true }), '000')}
			{/snippet}
		</Skeleton>
	</Case>

	<Case
		title="How old the data is"
		note="Silent while it is fresh. The page sets the limit, here an hour, and past it the age shows beside the page's actions with a way to read it again."
		frame={false}
	>
		<div class="overflow-hidden rounded-lg border border-border">
			<PageHeader
				title="Prices"
				age={{ at: checked, limit: HOUR, onrefresh: check, busy: checking }}
			/>
			<p class="p-(--pad) text-sm text-muted-foreground">Read {f.age(checked)}.</p>
		</div>
		<div class="mt-3 flex flex-wrap items-center gap-4">
			<Button variant="secondary" onclick={() => (checked = Date.now() - 3 * HOUR)}
				>Make it three hours old</Button
			>
			<Age at={checked} limit={HOUR} />
		</div>
	</Case>

	<Case
		title="A spinner"
		note="For the start of the app, or where nothing is known about what will come. It comes late too."
	>
		<div class="flex flex-wrap items-center gap-10">
			<Loading />
			<Loading label="Starting up" detail="This takes longer after an update" />
		</div>
	</Case>

	<Case
		title="Work with a known extent"
		note="With a value it is a bar that fills, without one it only says that something runs."
	>
		<div class="grid gap-4">
			<Progress {value} label="Reading the price list" />
			<Progress value={62} detail="{f.number(1204)} of {f.number(1940)} rows" />
			<Progress label="Looking for printers" />
		</div>
	</Case>

	<Case
		title="A button at work"
		note="The spinner takes the icon's place, so the button keeps its size. Press Apply."
	>
		<Actions
			primary={{ label: 'Apply', icon: 'add', onclick: run, busy }}
			secondary={[{ label: 'Scan again', onclick: run, busy }]}
			overflow={[{ label: 'Remove', destructive: true, guard: 'own', onclick: run, busy }]}
		/>
	</Case>
</Page>
