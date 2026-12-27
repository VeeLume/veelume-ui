<script lang="ts">
	import { createExpansion, Surface, type Row } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { staticBrowse } from '$lib/gallery/fixtures.svelte';
	import { shelf, some, type Wood } from '$lib/gallery/wood';

	const under = (w: Wood) => w.sizes;
	const opened = createExpansion();
	opened.open('w0');
	const inTable = createExpansion();
	inTable.open('w2');
	const single = createExpansion('one');
	single.open('w0');
	const inGroups = createExpansion();
	inGroups.open('w0');

	// ── a tree ─────────────────────────────────────────────────────────────
	type Place = Row & { places?: Place[] };
	const place = (key: string, title: string, places?: Place[]): Place => ({ key, title, places });
	const yard = [
		place('hall', 'Hall', [
			place('rack-a', 'Rack A', [
				place('a1', 'A1, long boards'),
				place('a2', 'A2, veneer'),
				place('a3', 'A3, offcuts that are still too good to burn and nobody dares to throw away')
			]),
			place('rack-b', 'Rack B', [place('b1', 'B1, dowels'), place('b2', 'B2, battens')])
		]),
		place('yard', 'Yard', [place('shed', 'Shed', [place('s1', 'S1, beams')])]),
		place('office', 'Office')
	];
	const tree = {
		sources: () => yard,
		derive: (ps: Place[]) => ps,
		searchIn: (p: Place) => [p.title],
		under: (p: Place) => p.places
	};
	const branches = createExpansion();
	branches.open('hall');
	branches.open('rack-a');
</script>

<Page
	wide
	title="Rows under rows"
	intro="A row can open more rows like itself: the thicknesses of a board, the members of a group, a tree. Never its details, which belong beside the list, where they do not push the other rows away."
>
	<Case
		title="In a list"
		note="The number says how many are under it. The arrow opens them, the row itself is still picked."
		frame={false}
	>
		<Surface.Root
			descriptor={{ ...some(5), under, facets: [] }}
			browse={staticBrowse()}
			expansion={opened}
			selected="w0-1"
		>
			<Surface.List onselect={() => {}} />
		</Surface.Root>
	</Case>

	<Case
		title="In a table"
		note="The same columns all the way down. Every level is sorted alike."
		frame={false}
	>
		<Surface.Root
			descriptor={{ ...some(6), under, facets: [] }}
			browse={staticBrowse({ sort: '-price' })}
			expansion={inTable}
		>
			<Surface.List form="table" onselect={() => {}} />
		</Surface.Root>
	</Case>

	<Case title="A tree" note="As deep as it goes." frame={false}>
		<Surface.Root descriptor={tree} browse={staticBrowse()} expansion={branches}>
			<Surface.List onselect={() => {}} />
		</Surface.Root>
	</Case>

	<Case
		title="Searching a tree"
		note="What is found stands under what it belongs to, whether that was open or not."
		frame={false}
	>
		<Surface.Root descriptor={tree} browse={staticBrowse({ q: 'veneer' })}>
			<Surface.List onselect={() => {}} />
		</Surface.Root>
	</Case>

	<Case
		title="One at a time"
		note="For long ones. The row you press stays under the pointer when another one above it closes, as far as the list can scroll."
		frame={false}
	>
		<div class="h-72">
			<Surface.Root
				descriptor={{ ...shelf, under, facets: [] }}
				browse={staticBrowse()}
				expansion={single}
			>
				<Surface.List onselect={() => {}} />
			</Surface.Root>
		</div>
	</Case>

	<Case title="Inside groups" frame={false}>
		<div class="h-80">
			<Surface.Root
				descriptor={{ ...shelf, under, facets: [], groupBy: [{ key: (w: Wood) => w.use }] }}
				browse={staticBrowse()}
				expansion={inGroups}
			>
				<Surface.List form="table" onselect={() => {}} />
			</Surface.Root>
		</div>
	</Case>
</Page>
