<script lang="ts">
	import { Shell, matchesText, type Action, type Found } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import OpenPalette from '$lib/gallery/OpenPalette.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { wait } from '$lib/gallery/stand-in';
	import { groups, settings, suppliers } from '$lib/gallery/workshop';
	import { keys } from '$lib/keys';

	let last = $state('Nothing yet');
	const found = (query: string): Found[] =>
		suppliers
			.filter((s) => matchesText(`${s.name} ${s.supplies}`, query))
			.map((s) => ({
				key: s.key,
				label: s.name,
				detail: s.supplies,
				icon: 'company',
				kind: 'Suppliers',
				href: s.href
			}));
	const actions: Action[] = [
		{ label: 'New loan', icon: 'add', shortcut: keys.newLoan, onclick: () => (last = 'New loan') },
		{
			label: 'Empty the bin',
			icon: 'delete',
			destructive: true,
			guard: { ask: 'Empty the bin?', because: 'The 12 things in it cannot be brought back.' },
			onclick: () => void (last = 'Bin emptied')
		}
	];
	const cases = [
		{ label: 'All three kinds', records: found, actions },
		{
			label: 'Records take a moment',
			records: async (q: string) => (await wait(1200), found(q)),
			actions
		},
		{
			label: 'Records cannot be asked',
			records: async (): Promise<Found[]> => {
				await wait(500);
				throw { kind: 'offline', message: 'No connection' };
			},
			actions
		},
		{ label: 'Pages only', records: undefined, actions: [] }
	];
</script>

<Page
	title="Search everything"
	intro="Ctrl+K anywhere, or the field on top of the sidebar, or More on a phone. It finds pages, records and what can be done right now, and says which is which. The app only adds its records."
>
	<p class="-mt-3 text-sm" role="status">Last: {last}</p>
	<Case
		title="What it finds"
		note="Type el for a supplier and pages, or bin for an action that asks first. Arrow keys go through it, Enter takes one."
	>
		<div class="flex flex-wrap gap-3">
			{#each cases as c (c.label)}
				<Shell.Root {groups} settings={settings.path} class="">
					<OpenPalette label={c.label} />
					<Shell.Palette records={c.records} actions={c.actions} />
				</Shell.Root>
			{/each}
		</div>
	</Case>
</Page>
