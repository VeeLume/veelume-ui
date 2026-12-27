<script lang="ts">
	import { Button, Picker, PickerDialog, notify } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import { editions } from '$lib/library.svelte';
	import type { Edition } from '$lib/fixtures/library';

	let dialogOpen = $state(false);
	let multiOpen = $state(false);

	const genres = [
		{ id: 'sf', name: 'Science fiction', hint: 'Most of the catalog' },
		{ id: 'fantasy', name: 'Fantasy', hint: 'With and without dragons' },
		{ id: 'litfic', name: 'Literary fiction', hint: 'Novels and stories' },
		{ id: 'nonfic', name: 'Non-fiction', hint: 'History, science and travel' },
		{ id: 'poetry', name: 'Poetry', hint: 'Collected and single works' }
	];

	let inlinePicked = $state<string | null>(null);
</script>

<div class="grid max-w-3xl gap-6">
	<div>
		<h1 class="text-lg font-semibold">Picker</h1>
		<p class="text-sm text-muted-foreground">
			One record or several out of a collection, where each needs more than a word to be told apart.
			In a dialog, or as part of a page.
		</p>
	</div>

	<Case
		title="One, in a dialog"
		note="The app's own editions. The caret starts in the search, and picking closes the dialog."
	>
		<Button variant="secondary" onclick={() => (dialogOpen = true)}>Pick an edition…</Button>
		<PickerDialog
			open={dialogOpen}
			onclose={() => (dialogOpen = false)}
			title="Pick an edition"
			items={editions.all}
			key={(e: Edition) => e.id}
			label={(e: Edition) => e.work_title}
			detail={(e: Edition) => `${e.author}, ${e.format}`}
			searchIn={(e: Edition) => [e.work_title, e.author]}
			onpick={([e]) =>
				notify({ level: 'success', title: 'Picked', body: e.work_title, source: 'gallery' })}
		/>
	</Case>

	<Case
		title="Several, in a dialog"
		note="What is picked stays picked while you search for more. One button takes them all."
	>
		<Button variant="secondary" onclick={() => (multiOpen = true)}>Pick genres…</Button>
		<PickerDialog
			open={multiOpen}
			onclose={() => (multiOpen = false)}
			title="Pick genres"
			multiple
			items={genres}
			key={(g) => g.id}
			label={(g) => g.name}
			detail={(g) => g.hint}
			onpick={(picked) =>
				notify({
					level: 'info',
					title: `${picked.length} genres picked`,
					body: picked.map((g) => g.name).join(', '),
					source: 'gallery'
				})}
		/>
	</Case>

	<Case title="As part of a page" note="The same list in a frame of the page's own." frame={false}>
		<div class="h-64 max-w-sm overflow-hidden rounded-lg border border-border bg-card">
			<Picker
				items={genres}
				key={(g) => g.id}
				label={(g) => g.name}
				detail={(g) => g.hint}
				onpick={([g]) => (inlinePicked = g.name)}
				class="h-full"
			/>
		</div>
		<p class="mt-2 text-xs text-muted-foreground">
			Picked: {inlinePicked ?? 'nothing yet'}
		</p>
	</Case>
</div>
