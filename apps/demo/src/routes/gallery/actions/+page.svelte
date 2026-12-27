<script lang="ts">
	import {
		ActionMenu,
		Actions,
		Bar,
		Button,
		PageHeader,
		Icon,
		StatusBadge,
		type Action,
		type ButtonVariant
	} from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';

	const variants: [ButtonVariant, string][] = [
		['primary', 'Save'],
		['secondary', 'Duplicate'],
		['ghost', 'Cancel'],
		['destructive', 'Delete']
	];
	const nothing = () => {};
	const overflow: Action[] = [
		{ label: 'Copy link', icon: 'link', onclick: nothing },
		{ label: 'Archive', icon: 'archive', onclick: nothing, disabled: true },
		{ label: 'Delete', icon: 'delete', onclick: nothing, destructive: true, guard: 'own' }
	];
	const save: Action = { label: 'Save', icon: 'done', onclick: nothing };
	const copy: Action = { label: 'Duplicate', icon: 'copy', onclick: nothing };
	const long =
		'A title that is far too long for the bar it is in, so that it has to give way to the actions';
</script>

<Page
	title="Buttons and bars"
	intro="One solid button per page or dialog, for the one step forward. Everything beside it is grey or plain, and what is rare or destructive waits in the menu."
>
	<Case title="Four kinds" note="Each at rest, with an icon, and disabled.">
		<div class="grid gap-3">
			{#each variants as [variant, label] (variant)}
				<div class="flex flex-wrap items-center gap-3">
					<Button {variant}>{label}</Button>
					<Button {variant}><Icon icon="done" />{label}</Button>
					<Button {variant} disabled>{label}</Button>
					<Button {variant} size="icon" title={label}><Icon icon="done" size="control" /></Button>
				</div>
			{/each}
		</div>
	</Case>

	<Case
		title="On every surface"
		note="Grey is a wash over what lies under it, so it stands apart on each."
		frame={false}
	>
		<div class="grid gap-3 sm:grid-cols-3">
			{#each ['bg-sunk', 'bg-background', 'bg-card'] as ground (ground)}
				<div class="flex gap-2 rounded-lg border border-border p-3 {ground}">
					<Button>Save</Button><Button variant="secondary">Duplicate</Button>
				</div>
			{/each}
		</div>
	</Case>

	<Case title="A cluster" note="Main action, others, menu. The same place on every screen.">
		<div class="grid justify-items-start gap-3">
			<Actions primary={save} secondary={[copy]} {overflow} />
			<Actions primary={{ ...save, busy: true }} secondary={[{ ...copy, disabled: true }]} />
			<Actions primary={{ label: 'Without an icon', onclick: nothing }} />
		</div>
	</Case>

	<Case title="The menu alone" note="Destructive last, in its own colour.">
		<ActionMenu actions={overflow} />
	</Case>

	<Case title="A bar" note="A control sits centred, with the same space above and below.">
		<div class="overflow-hidden rounded-lg border border-border">
			<Bar>
				<span class="flex-1 text-base font-semibold">Editions</span>
				<Button variant="secondary">Import</Button>
				<Button><Icon icon="add" />New</Button>
			</Bar>
		</div>
	</Case>

	<Case title="A record's header" note="With a way back, with a status, and with too much text.">
		<div class="grid gap-3">
			<div class="overflow-hidden rounded-lg border border-border">
				<PageHeader title="The Left Hand of Darkness" onback={nothing} backAlways>
					{#snippet actions()}<Actions primary={save} {overflow} />{/snippet}
				</PageHeader>
			</div>
			<div class="overflow-hidden rounded-lg border border-border">
				<PageHeader title={long}>
					{#snippet actions()}<Actions primary={save} secondary={[copy]} {overflow} />{/snippet}
				</PageHeader>
			</div>
		</div>
	</Case>

	<Case title="Beside a status" note="A badge is a pill and never looks like something to press.">
		<div class="flex items-center gap-3">
			<StatusBadge status="late" map={{ late: { label: () => 'Overdue', tone: 'destructive' } }} />
			<Button variant="secondary">Remind</Button>
		</div>
	</Case>
</Page>
