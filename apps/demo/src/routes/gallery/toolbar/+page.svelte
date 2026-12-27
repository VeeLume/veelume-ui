<script lang="ts">
	import { Button, Surface } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import { descriptor, staticBrowse } from '$lib/gallery/fixtures.svelte';
</script>

<div class="grid max-w-3xl gap-6">
	<h1 class="text-lg font-semibold">Surface.Toolbar</h1>
	<p class="-mt-4 text-sm text-muted-foreground">
		The escalation bar, and the default is not to have one. It holds only what belongs to neither
		pane, such as an export of everything. Search, filters and the count live in
		<a class="underline" href="/gallery/list-header">Surface.ListHeader</a>, because they belong to
		the list. The title and the year a page is about are in the
		<a class="underline" href="/gallery/header">page header</a>.
	</p>

	<Case
		title="empty"
		note="Nothing supplied, so it renders an empty bar. That is the tell that a surface should have omitted it — most surfaces have no chrome in this bucket at all."
		frame={false}
	>
		<Surface.Root
			{descriptor}
			browse={staticBrowse()}
			class="overflow-hidden rounded-lg border border-border"
		>
			<Surface.Toolbar />
			<div class="p-(--pad)"><Surface.List /></div>
		</Surface.Root>
	</Case>

	<Case
		title="surface-wide action"
		note="An action that operates on the surface rather than on the list or the open record — import, export, reset. A 'New …' is NOT one of these: it creates a row, so it belongs to the list."
		frame={false}
	>
		<Surface.Root
			{descriptor}
			browse={staticBrowse()}
			class="overflow-hidden rounded-lg border border-border"
		>
			<Surface.Toolbar>
				{#snippet actions()}
					<Button variant="secondary">Export</Button>
				{/snippet}
			</Surface.Toolbar>
			<div class="p-(--pad)"><Surface.List /></div>
		</Surface.Root>
	</Case>
</div>
