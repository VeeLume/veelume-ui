<script lang="ts">
	import { Surface, type Row } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { rows, staticBrowse } from '$lib/gallery/fixtures.svelte';
	import { manyWoods, shelf, some, type Wood } from '$lib/gallery/wood';

	let picked = $state<string | null>('w1');
	const words = { sources: () => rows, derive: (rs: Row[]) => rs };
</script>

<Page
	wide
	title="Tiles"
	intro="Where a picture says more than a line of text. As many stand side by side as have room, and on a phone they are a list."
>
	<Case
		title="With pictures"
		note="One that is missing, or does not load, leaves a sign in its place."
		frame={false}
	>
		<div class="h-[30rem]">
			<Surface.Root descriptor={shelf} browse={staticBrowse()} selected={picked}>
				<Surface.List form="tiles" onselect={(w) => (picked = w.key)} />
			</Surface.Root>
		</div>
	</Case>

	<Case title="In groups" frame={false}>
		<div class="h-96">
			<Surface.Root
				descriptor={{ ...shelf, groupBy: [{ key: (w: Wood) => w.use }] }}
				browse={staticBrowse()}
			>
				<Surface.List form="tiles" />
			</Surface.Root>
		</div>
	</Case>

	<Case
		title="Words only"
		note="No picture anywhere, so there is no room kept for one."
		frame={false}
	>
		<Surface.Root descriptor={words} browse={staticBrowse()}>
			<Surface.List form="tiles" onselect={() => {}} />
		</Surface.Root>
	</Case>

	<Case title="A picture of the page’s own" note="Drawn, in place of an image." frame={false}>
		<Surface.Root descriptor={{ ...some(4), facets: [], columns: [] }} browse={staticBrowse()}>
			<Surface.List form="tiles" onselect={() => {}}>
				{#snippet picture(w: Row)}
					<span class="grid h-20 place-items-center bg-secondary text-2xl font-semibold"
						>{(w as Wood).code}</span
					>
				{/snippet}
			</Surface.List>
		</Surface.Root>
	</Case>

	<Case title="3,000 tiles" note="Only the lines that are visible are drawn." frame={false}>
		<div class="h-96">
			<Surface.Root descriptor={{ ...shelf, sources: () => manyWoods }} browse={staticBrowse()}>
				<Surface.List form="tiles" />
			</Surface.Root>
		</div>
	</Case>
</Page>
