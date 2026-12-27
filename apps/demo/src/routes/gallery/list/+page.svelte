<script lang="ts">
	import { moved, wait } from '$lib/gallery/stand-in';
	import { Surface, type GroupHeader } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import {
		descriptor,
		staticBrowse,
		groupedByAuthor,
		foldedByEra,
		groupedByEraAuthor,
		bigGroupedDescriptor,
		type DemoRow,
		type GroupedRow
	} from '$lib/gallery/fixtures.svelte';

	const browse = staticBrowse();
	let steps = $state(
		['Cut the boards', 'Glue the top', 'Turn the legs', 'Sand it', 'Oil it'].map((title, i) => ({
			key: `s${i}`,
			title,
			note: ''
		}))
	);
	const ordered = { ...descriptor, sources: () => steps, facets: [], sorts: [] };
	const emptyDescriptor = { ...descriptor, sources: () => [] };
</script>

<Page
	title="List"
	intro="A list brings its own search and filters, draws its rows, and knows every state it can be in. Its header has a page of its own."
>
	<Case
		title="A row"
		note="Title, second line, value and status. The long one is cut off and never widens the list."
		frame={false}
	>
		<Surface.Root {descriptor} browse={staticBrowse()}>
			<Surface.List status="ready" />
		</Surface.Root>
	</Case>

	<Case title="One is open" note="The page says which, from its address." frame={false}>
		<Surface.Root {descriptor} browse={staticBrowse()} selected="b">
			<Surface.List status="ready" />
		</Surface.Root>
	</Case>

	<Case
		title="In an order of your own"
		note="Drag a row by its handle, press the arrow keys on it, or press it for a menu. While you search the handles are gone, since a place among a few rows says nothing about all of them."
		frame={false}
	>
		<Surface.Root descriptor={ordered} browse={staticBrowse()}>
			<Surface.List
				move={async (r, to) => {
					await wait(300);
					steps = moved(steps, (s) => s.key === r.key, to);
				}}
			/>
		</Surface.Root>
	</Case>

	<Case
		title="Loading for the first time"
		note="Bars in the rows’ own lines, after a moment."
		frame={false}
	>
		<Surface.Root descriptor={emptyDescriptor} browse={staticBrowse()}>
			<Surface.List status="loading" />
		</Surface.Root>
	</Case>

	<Case
		title="It failed"
		note="With nothing to show. The Failures page has the other case, rows that were already there."
		frame={false}
	>
		<Surface.Root descriptor={emptyDescriptor} browse={staticBrowse()}>
			<Surface.List
				status="error"
				error={{ kind: 'offline', message: 'The server did not answer within 10 seconds.' }}
				onrefresh={() => {}}
			/>
		</Surface.Root>
	</Case>

	<Case title="Nothing yet" note="The page gives the words for it." frame={false}>
		<Surface.Root descriptor={emptyDescriptor} browse={staticBrowse()}>
			<Surface.List status="ready" />
		</Surface.Root>
	</Case>

	<Case
		title="Nothing matches"
		note="The list says so by itself, names what hides the rows and takes it away."
		frame={false}
	>
		<Surface.Root {descriptor} browse={staticBrowse({ q: 'zzzz' })}>
			<Surface.List status="ready" />
		</Surface.Root>
	</Case>

	<Case
		title="With a header of its own"
		note="A page that draws the header puts its count there, so the list shows none."
		frame={false}
	>
		<Surface.Root {descriptor} browse={staticBrowse({ q: 'a' })}>
			<Surface.List status="ready">
				{#snippet header()}
					<div class="flex items-center gap-2 border-b border-border px-3 py-2 text-sm">
						<span class="font-medium">A page's own bar</span>
						<span class="ml-auto text-xs text-muted-foreground">its own count</span>
					</div>
				{/snippet}
			</Surface.List>
		</Surface.Root>
	</Case>

	<Case
		title="Fetching"
		note="Rows stay while the list fetches in the background. A bar moves along their top edge and takes no height, so nothing shifts."
		frame={false}
	>
		<Surface.Root {descriptor} browse={staticBrowse()}>
			<Surface.List status="refreshing" fetching />
		</Surface.Root>
	</Case>

	<Case
		title="More to load"
		note="The source stopped at its limit. The bar at the bottom says so and stays in view, filtered or not; while it loads, its button is busy."
		frame={false}
	>
		<Surface.Root {descriptor} browse={staticBrowse({ q: 'a' })}>
			<Surface.List status="ready" hasMore onloadmore={() => {}} />
		</Surface.Root>
	</Case>

	<Case
		title="Old rows"
		note="Past the limit the page sets, for a list that stands among others. A page with one list says it in its header."
		frame={false}
	>
		<Surface.Root {descriptor} browse={staticBrowse()}>
			<Surface.List
				status="ready"
				updatedAt={Date.now() - 8 * 60_000}
				staleAfter={0}
				onrefresh={() => {}}
			/>
		</Surface.Root>
	</Case>

	<Case
		title="In groups"
		note="Rows keep their order inside a group, and the count is what is visible."
		frame={false}
	>
		<Surface.Root descriptor={groupedByAuthor} browse={staticBrowse()}>
			<Surface.List status="ready" />
		</Surface.Root>
	</Case>

	<Case
		title="In groups within groups"
		note="Every row stands one step further in than the deepest heading."
		frame={false}
	>
		<Surface.Root descriptor={groupedByEraAuthor} browse={staticBrowse()}>
			<Surface.List status="ready" />
		</Surface.Root>
	</Case>

	<Case
		title="A group that begins closed"
		note="For what is finished or past. It stands after the others in every order, and its heading opens it, also with the arrow keys. The open row is never hidden in it."
		frame={false}
	>
		<div class="grid gap-3 sm:grid-cols-2">
			<Surface.Root descriptor={foldedByEra} browse={staticBrowse()}>
				<Surface.List status="ready" />
			</Surface.Root>
			<Surface.Root descriptor={foldedByEra} browse={staticBrowse()} selected="g2">
				<Surface.List status="ready" />
			</Surface.Root>
		</div>
	</Case>

	<Case
		title="A closed group while searching"
		note="The search looks inside, so what it finds there is in sight."
		frame={false}
	>
		<Surface.Root descriptor={foldedByEra} browse={staticBrowse({ q: 'le guin' })}>
			<Surface.List status="ready" />
		</Surface.Root>
	</Case>

	<Case
		title="Groups while searching"
		note="A group with nothing left in it is gone."
		frame={false}
	>
		<Surface.Root descriptor={groupedByAuthor} browse={staticBrowse({ q: 'kindred' })}>
			<Surface.List status="ready" />
		</Surface.Root>
	</Case>

	<Case
		title="Group headings of the page’s own"
		note="For a sum or a count the list cannot know."
		frame={false}
	>
		<Surface.Root descriptor={groupedByEraAuthor} browse={staticBrowse()}>
			<Surface.List status="ready">
				{#snippet group(h: GroupHeader<GroupedRow>)}
					<div
						class="flex items-baseline gap-2 border-b border-border/50 px-3 pb-1
						       {h.level === 0 ? 'pt-4 text-sm' : 'pt-2 text-xs'}"
					>
						<span class="font-semibold {h.level === 0 ? 'text-primary' : ''}">{h.label}</span>
						<span class="text-xs tabular-nums text-muted-foreground">
							{h.rows.length}
							{h.rows.length === 1 ? 'work' : 'works'}
						</span>
					</div>
				{/snippet}
			</Surface.List>
		</Surface.Root>
	</Case>

	<Case title="600 rows in groups" note="Only what is visible is drawn." frame={false}>
		<!-- Bounded from outside: the list only draws a part when it has to scroll. -->
		<div class="h-80">
			<Surface.Root descriptor={bigGroupedDescriptor} browse={staticBrowse()}>
				<Surface.List status="ready" />
			</Surface.Root>
		</div>
	</Case>

	<Case
		title="Rows of the page’s own"
		note="The list keeps its header, states and scrolling."
		frame={false}
	>
		<Surface.Root {descriptor} {browse}>
			<Surface.List status="ready">
				<!-- The param needs annotating: the surface context is not generic, so
				     `Surface.List` cannot infer the concrete row type from `Root` and
				     falls back to the base `Row`. A wart of the context approach, not
				     of this page. -->
				{#snippet row(r: DemoRow)}
					<div
						class="flex items-center gap-2 border-b border-border px-3 py-2 text-sm last:border-b-0"
					>
						<span class="font-mono text-xs text-muted-foreground">{r.key}</span>
						<span class="flex-1 truncate">{r.title}</span>
						<span class="text-xs text-muted-foreground">{r.note}</span>
					</div>
				{/snippet}
			</Surface.List>
		</Surface.Root>
	</Case>
</Page>
