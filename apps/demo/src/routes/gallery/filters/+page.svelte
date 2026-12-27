<script lang="ts">
	import { Surface } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { staticBrowse } from '$lib/gallery/fixtures.svelte';
	import { manyWoods, shelf } from '$lib/gallery/wood';

	const plain = { ...shelf, columns: undefined };
	const big = { ...shelf, sources: () => manyWoods };
</script>

<Page
	wide
	title="Filters"
	intro="Two ways to the same filters, and each list picks one. Behind a button for a list that is narrow or all of one kind, as words in the search field for a large set with many of them. Values of one filter add up, filters narrow each other."
>
	<Case
		title="Filter words"
		note="Click into the field for every filter, or type “wal” or “low” and pick with the arrow keys and Enter. Backspace takes the last one out. The number at each value is what it would leave."
		frame={false}
	>
		<div class="h-96">
			<Surface.Root descriptor={big} browse={staticBrowse({ wood: ['Oak', 'Walnut'] })}>
				<Surface.List form="table" filters="words" />
			</Surface.Root>
		</div>
	</Case>

	<Case title="Many words" note="They wrap, and the field grows." frame={false}>
		<Surface.Root
			descriptor={{ ...plain, sources: () => shelf.sources().slice(0, 10) }}
			browse={staticBrowse({
				use: ['Boards', 'Veneer', 'Battens', 'Dowels'],
				supplier: ['Elm Timber', 'Olsen Boards', 'Ravensworth and Daughters', 'Karsten', 'Pike'],
				stock: 'in'
			})}
		>
			<Surface.List filters="words" />
		</Surface.Root>
	</Case>

	<Case
		title="Filter words on a phone"
		note="The panel opens by the button in the field, and holds the order of the rows too."
		frame={false}
	>
		<div class="h-80 max-w-sm">
			<Surface.Root descriptor={shelf} browse={staticBrowse({ stock: 'low' })}>
				<Surface.List filters="words" />
			</Surface.Root>
		</div>
	</Case>

	<Case
		title="Filter button"
		note="The number on it says how many filters are in use. Its panel holds the order of the rows as well. A value that would leave nothing dims and stays where it is."
		frame={false}
	>
		<div class="h-80 max-w-md">
			<Surface.Root descriptor={shelf} browse={staticBrowse({ stock: 'out' })}>
				<Surface.List />
			</Surface.Root>
		</div>
	</Case>

	<Case title="Each by itself" note="For a page that draws its own header.">
		<Surface.Root descriptor={shelf} browse={staticBrowse({ stock: 'low' })}>
			<div class="flex gap-2">
				<Surface.FilterButton />
				<Surface.FilterField class="flex-1" placeholder="Wood, number or supplier" />
			</div>
		</Surface.Root>
	</Case>
</Page>
