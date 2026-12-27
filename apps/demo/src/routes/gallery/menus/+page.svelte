<script lang="ts">
	import { ActionMenu, Card, ContextMenu, Icon, Surface, type Action } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { staticBrowse } from '$lib/gallery/fixtures.svelte';
	import { wait } from '$lib/gallery/stand-in';
	import { some, type Wood } from '$lib/gallery/wood';
	import { keys } from '$lib/keys';

	let last = $state('Nothing yet');
	const say = (text: string) => () => void (last = text);

	const plain: Action[] = [
		{ label: 'Duplicate', onclick: say('Duplicated') },
		{ label: 'Move to another shelf', onclick: say('Moved') },
		{ label: 'Print a label', onclick: say('Printed'), disabled: true }
	];

	// ── what guards a loss ─────────────────────────────────────────────────
	let there = $state(['Offcuts', 'Old price list', 'Elm Timber']);
	const drop = (name: string) => () => void (there = there.filter((t) => t !== name));
	const guarded: Record<string, Action> = {
		Offcuts: {
			label: 'Delete',
			icon: 'delete',
			destructive: true,
			guard: { undone: 'Offcuts deleted', undo: () => (there = ['Offcuts', ...there]) },
			onclick: drop('Offcuts')
		},
		'Old price list': {
			label: 'Delete',
			icon: 'delete',
			destructive: true,
			guard: {
				ask: 'Delete the old price list?',
				because: 'Its 214 prices go with it, and orders that used them keep only the total.'
			},
			onclick: async () => {
				await wait(900);
				drop('Old price list')();
			}
		},
		'Elm Timber': {
			label: 'Delete',
			icon: 'delete',
			destructive: true,
			guard: { ask: 'Delete Elm Timber?', because: 'This one always fails, so the reason shows.' },
			onclick: async () => {
				await wait(600);
				throw { kind: 'refused', message: 'Two orders with them are still open.' };
			}
		}
	};

	// ── a list ─────────────────────────────────────────────────────────────
	let woods = $state(some(6).sources());
	const shelf = { ...some(6), sources: () => woods, facets: [] };
	const ofWood = (w: Wood): Action[] => [
		{ label: 'Order more', icon: 'add', onclick: say(`Ordered ${w.title}`) },
		{ label: 'Copy the number', icon: 'copy', onclick: say(`Copied ${w.code}`) },
		{
			label: 'Delete',
			icon: 'delete',
			shortcut: keys.deleteDraft,
			destructive: true,
			guard: {
				undone: `${w.title} deleted`,
				undo: () =>
					(woods = some(6)
						.sources()
						.filter((x) => x.key === w.key || woods.includes(x)))
			},
			onclick: () => (woods = woods.filter((x) => x.key !== w.key))
		}
	];
	let picked = $state<string | null>(null);
</script>

<Page
	title="Menus"
	intro="What is rare or destructive waits behind More. The same menu can also stand at the pointer. Every action that destroys something names its guard: a question first, or an undo afterwards."
>
	<p class="-mt-3 text-sm" role="status">Last: {last}</p>

	<Case
		title="Icons and shortcuts"
		note="Icons on all items or on none: with one missing, the menu shows none. A shortcut stands beside its item. What destroys comes last, apart from the rest."
	>
		<div class="flex flex-wrap gap-8 text-sm">
			<span class="flex items-center gap-2"
				>With icons <ActionMenu actions={ofWood(woods[0])} /></span
			>
			<span class="flex items-center gap-2">Without <ActionMenu actions={plain} /></span>
			<span class="flex items-center gap-2">
				One is missing <ActionMenu actions={[...ofWood(woods[0]).slice(0, 1), ...plain]} />
			</span>
		</div>
	</Case>

	<Case
		title="What guards a loss"
		note="The first is gone at once and can be brought back. The second asks and stays while it works. The third asks and fails, and says why right there."
	>
		<ul class="grid gap-1 text-sm">
			{#each there as name (name)}
				<li class="flex max-w-80 items-center justify-between">
					{name}<ActionMenu actions={[guarded[name]]} />
				</li>
			{/each}
		</ul>
	</Case>

	<Case
		title="At the pointer"
		note="The other mouse button, the Menu key, or a finger that stays. On a phone it is a sheet with the thing's name above it. Nobody can see that this menu exists, so everything in it is also somewhere else."
		frame={false}
	>
		<ContextMenu title="Walnut table" actions={plain} class="max-w-72">
			<Card title="Walnut table">
				{#snippet end()}<ActionMenu actions={plain} />{/snippet}
				<p class="flex items-center gap-2 text-sm text-muted-foreground">
					<Icon icon="stock" />Two are finished.
				</p>
			</Card>
		</ContextMenu>
	</Case>

	<Case
		title="On the rows of a list"
		note="The same at a row. A shortcut works on the row that has the focus: reach one with the arrow keys and press Delete."
		frame={false}
	>
		<div class="h-80">
			<Surface.Root descriptor={shelf} browse={staticBrowse()} selected={picked}>
				<Surface.List menu={ofWood} onselect={(w) => (picked = w.key)} />
			</Surface.Root>
		</div>
	</Case>
</Page>
