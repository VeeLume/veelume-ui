<script lang="ts">
	import { Actions, Button, PageHeader, ViewTabs, type ViewItem } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';

	const nothing = () => {};

	const two: ViewItem[] = [
		{ value: 'plan', label: 'Plan' },
		{ value: 'parts', label: 'Parts', count: 48 }
	];
	const record: ViewItem[] = [
		{ value: 'overview', label: 'Overview', icon: 'info' },
		{ value: 'deliveries', label: 'Deliveries', icon: 'delivery', count: 9 },
		{ value: 'prices', label: 'Prices', icon: 'money', count: 57 },
		{
			value: 'messages',
			label: 'Messages',
			icon: 'message',
			disabled: true,
			reason: 'No mailbox is connected'
		}
	];
	const many: ViewItem[] = [
		'Overview',
		'Deliveries',
		'Prices',
		'Contacts',
		'Documents',
		'Complaints',
		'Messages',
		'History'
	].map((label) => ({ value: label, label }));
	const links: ViewItem[] = [
		{ value: 'header', label: 'This page', href: '/gallery/header' },
		{ value: 'frame', label: 'Page frame', href: '/gallery/frame' }
	];

	let a = $state('plan');
	let b = $state('deliveries');
	let c = $state('Contacts');
	let year = $state('2026');
	const years = $derived({
		label: 'Year',
		choices: ['2026', '2025', '2024', '2023'].map((y, i) => ({
			key: y,
			label: y,
			count: [212, 1248, 1190, 964][i],
			current: y === year,
			onpick: () => (year = y)
		}))
	});

	const create = { label: 'New order', icon: 'add' as const, onclick: nothing };
	const edit = { label: 'Edit', icon: 'edit' as const, onclick: nothing };
	const box = 'overflow-hidden rounded-lg border border-border';
</script>

<div class="grid max-w-4xl gap-6">
	<div>
		<h1 class="text-base font-semibold">Page header and views</h1>
		<p class="mt-1 text-sm text-muted-foreground">
			What a page or a record is, its views, and what can be done with it. How it behaves inside an
			app, also on a phone, is on the page called Page frame.
		</p>
	</div>

	<Case title="A page" note="Its name and its one step forward." frame={false}>
		<div class={box}>
			<PageHeader title="Customers">
				{#snippet actions()}<Actions primary={create} />{/snippet}
			</PageHeader>
		</div>
	</Case>

	<Case
		title="With views"
		note="Different things about one page, never a part of its list: that is a filter, or a group that folds. In the middle while there is room, and the arrow keys move along them."
		frame={false}
	>
		<div class={box}>
			<PageHeader title="Oak staircase" views={two} view={a} onview={(v) => (a = v)}>
				{#snippet actions()}<Actions primary={create} />{/snippet}
			</PageHeader>
		</div>
	</Case>

	<Case
		title="A year"
		note="What the whole page is about stands beside the title and opens the others. Its values are data and there is one more every year, so they are not tabs."
		frame={false}
	>
		<div class="grid gap-3">
			<div class={box}>
				<PageHeader title="Invoices" scope={years} />
			</div>
			<div class={box}>
				<PageHeader title="Workload" scope={years} views={two} view={a} onview={(v) => (a = v)}>
					{#snippet actions()}<Actions primary={create} />{/snippet}
				</PageHeader>
			</div>
		</div>
	</Case>

	<Case
		title="A record that is a page of its own"
		note="The way back is there at every width. A disabled view says why in its tooltip."
		frame={false}
	>
		<div class={box}>
			<PageHeader
				title="Elm Timber"
				onback={nothing}
				backAlways
				views={record}
				view={b}
				onview={(v) => (b = v)}
			>
				{#snippet actions()}<Actions secondary={[edit]} />{/snippet}
			</PageHeader>
		</div>
	</Case>

	<Case
		title="Too much for one row"
		note="The views take the row below, and scroll sideways when even that is too narrow. The open one is always in sight."
		frame={false}
	>
		<div class="{box} max-w-xl">
			<PageHeader
				title="Ravensworth and Daughters Reclaimed Timber"
				onback={nothing}
				backAlways
				views={many}
				view={c}
				onview={(v) => (c = v)}
			>
				{#snippet actions()}<Actions primary={create} secondary={[edit]} />{/snippet}
			</PageHeader>
		</div>
	</Case>

	<Case
		title="On a phone"
		note="Choose Phone above. The main action keeps its words: the others go behind More, then its icon goes, then the name takes a second line. A label that is long for another reason has a short one for this width."
		frame={false}
	>
		<div class="grid gap-3">
			<div class={box}>
				<PageHeader title="Sabine Lindner" onback={nothing} backAlways>
					{#snippet actions()}
						<Actions
							primary={{ label: 'Rechnung erstellen', icon: 'document', onclick: nothing }}
							secondary={[edit]}
						/>
					{/snippet}
				</PageHeader>
			</div>
			<div class={box}>
				<PageHeader title="Sabine Lindner" onback={nothing} backAlways>
					{#snippet actions()}
						<Actions
							primary={{ label: '12 Änderungen speichern', short: 'Speichern', onclick: nothing }}
							secondary={[{ label: 'Verwerfen', icon: 'undo', onclick: nothing }]}
						/>
					{/snippet}
				</PageHeader>
			</div>
		</div>
	</Case>

	<Case
		title="Tabs alone"
		note="For a part of a page with views of its own. These are links, so each has an address."
	>
		<ViewTabs views={links} class="h-(--control)" />
	</Case>
</div>
