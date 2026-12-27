<script lang="ts">
	/** Every reason for an empty place, each with its own words and way on. */
	import {
		AllDone,
		NeedsPermission,
		NothingMatches,
		NothingYet,
		Placeholder,
		Surface
	} from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { descriptor, staticBrowse } from '$lib/gallery/fixtures.svelte';

	const none = { ...descriptor, sources: () => [] };
	const nothing = () => {};
	let cleared = $state(false);
</script>

<Page
	title="Nothing to show"
	intro="An empty place always says why it is empty, and the reasons never look alike: there is nothing yet, the filters hide it, it is all done, a permission is missing, or nothing has been picked."
>
	<Case
		title="Nothing yet"
		note="Says what will be here and offers the step that fills it. The icon is the one of the things themselves."
	>
		<NothingYet
			title="No orders yet"
			note="An order holds what is to be built, for whom and by when."
			icon="tasks"
			action={{ label: 'New order', icon: 'add', onclick: nothing }}
		/>
	</Case>

	<Case title="Nothing yet, in as few words as possible">
		<NothingYet />
	</Case>

	<Case
		title="Nothing matches"
		note="Names what hides how much. Clear filters takes the search away as well."
	>
		{#if cleared}
			<p class="text-sm">
				All 214 materials are back.
				<button class="text-primary hover:underline" onclick={() => (cleared = false)}
					>Filter again</button
				>
			</p>
		{:else}
			<NothingMatches
				by={['“walnut”', 'Supplier', 'In stock']}
				hidden={214}
				onclear={() => (cleared = true)}
			/>
		{/if}
	</Case>

	<Case title="One hidden, and a count nobody knows">
		<div class="grid md:grid-cols-2">
			<NothingMatches by={['Supplier']} hidden={1} onclear={nothing} />
			<NothingMatches onclear={nothing} />
		</div>
	</Case>

	<Case title="All done" note="Good news. It says when there will be more, if anybody knows.">
		<AllDone
			title="Every order is delivered"
			note="The next one is planned for January."
			action={{ label: 'Show delivered orders', onclick: nothing }}
		/>
	</Case>

	<Case
		title="A permission is missing"
		note="An instruction, not an error: it says what is needed and how to get it."
	>
		<NeedsPermission
			title="The reports need access to the accounts"
			note="Whoever manages the workshop can give it to you under Settings, People."
			action={{ label: 'Ask for access', onclick: nothing }}
		/>
	</Case>

	<Case title="Nothing picked" note="Beside a list, until something in it is opened.">
		<Placeholder>Pick a supplier.</Placeholder>
	</Case>

	<Case
		title="In a list"
		note="The list tells the two apart by itself. The page only gives the words for an empty one."
		frame={false}
	>
		<div class="grid gap-4 md:grid-cols-2">
			<div class="flex h-96 min-w-0">
				<Surface.Root descriptor={none} browse={staticBrowse()} class="min-h-0 flex-1">
					<Surface.List>
						{#snippet empty()}
							<NothingYet title="No books yet" note="Add the one you are reading." icon="library" />
						{/snippet}
					</Surface.List>
				</Surface.Root>
			</div>
			<div class="flex h-96 min-w-0">
				<Surface.Root {descriptor} browse={staticBrowse({ q: 'walnut' })} class="min-h-0 flex-1">
					<Surface.List />
				</Surface.Root>
			</div>
		</div>
	</Case>
</Page>
