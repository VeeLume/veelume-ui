<script lang="ts">
	import {
		Settings,
		Surface,
		defineShortcuts,
		type SettingsCategory,
		type Shortcut
	} from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { staticBrowse } from '$lib/gallery/fixtures.svelte';
	import { settings } from '$lib/gallery/workshop';
	import { manyWoods, shelf, some } from '$lib/gallery/wood';

	const categories: SettingsCategory[] = [
		{
			id: 'appearance',
			label: 'Appearance',
			description: 'Theme and density',
			icon: 'appearance',
			path: `${settings.path}/appearance`
		}
	];
	let picked = $state<string | null>(null);
	let tile = $state<string | null>(null);

	/** What the kit says to a shortcut that cannot be. */
	const attempts = ['Ctrl+F', 'N', 'Ctrl+Alt+E', 'Ctrl+K'].map((keys) => {
		const shortcut: Shortcut = { keys, label: () => 'An attempt' };
		try {
			defineShortcuts({ attempt: shortcut });
			return { keys, why: 'Taken' };
		} catch (e) {
			return { keys, why: (e as Error).message.replace('veelume-ui: ', '') };
		}
	});
</script>

<Page
	title="Keyboard"
	intro="Everything can be done without a mouse. F6 goes from one area of the page to the next, Tab goes through what is in it, and a list is one stop that the arrow keys move in."
>
	<Case
		title="A list is one stop"
		note="Tab into it, then use the arrow keys, Home, End or the first letters of a name. The next Tab leaves it. There are 3,000 rows in it."
		frame={false}
	>
		<div class="h-72">
			<Surface.Root
				descriptor={{ ...shelf, sources: () => manyWoods, facets: [] }}
				browse={staticBrowse()}
				selected={picked}
			>
				<Surface.List onselect={(w) => (picked = w.key)} />
			</Surface.Root>
		</div>
	</Case>

	<Case title="Tiles" note="Here the arrow keys go sideways as well." frame={false}>
		<div class="h-96">
			<Surface.Root
				descriptor={{ ...some(12), facets: [] }}
				browse={staticBrowse()}
				selected={tile}
			>
				<Surface.List form="tiles" onselect={(w) => (tile = w.key)} />
			</Surface.Root>
		</div>
	</Case>

	<Case
		title="The page in the settings"
		note="Nobody writes it. It lists what the kit and the app declared, by where it works, and Settings.Root adds it to the settings by itself."
		frame={false}
	>
		<div class="h-[32rem] overflow-hidden rounded-lg border border-border">
			<Settings.Root {categories} root={settings.path}><Settings.Shortcuts /></Settings.Root>
		</div>
	</Case>

	<Case
		title="What is refused"
		note="An app that declares one of these stops at once while it is being written, not when somebody presses it."
	>
		<dl class="grid grid-cols-[7rem_1fr] gap-y-1.5 text-sm">
			{#each attempts as a (a.keys)}
				<dt class="font-medium">{a.keys}</dt>
				<dd class="text-muted-foreground">{a.why}</dd>
			{/each}
		</dl>
	</Case>
</Page>
