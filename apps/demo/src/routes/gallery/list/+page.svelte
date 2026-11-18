<script lang="ts">
	import { Surface, type GroupHeader } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import {
		descriptor,
		rows,
		staticBrowse,
		groupedRows,
		groupedByAuthor,
		groupedByEraAuthor,
		bigGroupedDescriptor,
		type DemoRow,
		type GroupedRow
	} from '$lib/gallery/fixtures.svelte';

	const browse = staticBrowse();
	const emptyDescriptor = { ...descriptor, sources: () => [] };
</script>

<div class="grid max-w-3xl gap-6">
	<h1 class="text-lg font-semibold">Surface.List</h1>

	<p class="-mt-4 text-sm text-muted-foreground">
		The list owns its own header — search and filters act on the list, so they ride inside it. See
		<a class="underline" href="/gallery/list-header">Surface.ListHeader</a> for that band's own states.
	</p>

	<Case
		title="ready"
		note="Row anatomy: title, subtitle, trailing, badge. The last row is deliberately overlong — it must truncate, never wrap or widen the pane."
		frame={false}
	>
		<Surface.Root {descriptor} browse={staticBrowse()}>
			<Surface.List status="ready" />
		</Surface.Root>
	</Case>

	<Case
		title="selected"
		note="Selection is passed in, not owned — it comes from the URL."
		frame={false}
	>
		<Surface.Root {descriptor} browse={staticBrowse()} selected="b">
			<Surface.List status="ready" />
		</Surface.Root>
	</Case>

	<Case
		title="refreshing"
		note="THE state both donor apps lacked. Data stays on screen while revalidating — collapsing this into `loading` blanks out good data, into `ready` makes it invisible."
		frame={false}
	>
		<Surface.Root {descriptor} browse={staticBrowse()}>
			<Surface.List status="refreshing" />
		</Surface.Root>
	</Case>

	<Case title="loading" frame={false}>
		<Surface.Root descriptor={emptyDescriptor} browse={staticBrowse()}>
			<Surface.List status="loading" />
		</Surface.Root>
	</Case>

	<Case
		title="error"
		note="Reachable only because the gallery renders states directly — talking the backend into failing on demand is exactly the friction that leaves error states unseen."
		frame={false}
	>
		<Surface.Root descriptor={emptyDescriptor} browse={staticBrowse()}>
			<Surface.List status="error" />
		</Surface.Root>
	</Case>

	<Case
		title="empty — nothing matches"
		note="Distinct from 'nothing exists'. The label comes from the app's catalogue, so this one is German."
		frame={false}
	>
		<Surface.Root descriptor={emptyDescriptor} browse={staticBrowse()}>
			<Surface.List status="ready" />
		</Surface.Root>
	</Case>

	<Case
		title="filtered to nothing"
		note="Same empty rendering, different cause: {rows.length} rows exist, the search excludes them all. Note the count strip — it appears ONLY while narrowing, so it costs nothing on a surface nobody has filtered, and when it does appear it answers the question just asked and carries the way out."
		frame={false}
	>
		<Surface.Root {descriptor} browse={staticBrowse({ q: 'zzzz' })}>
			<Surface.List status="ready" />
		</Surface.Root>
	</Case>

	<Case
		title="a replaced header owns the count"
		note="With a `header` snippet the page draws its own band and puts its count there, so the narrowed-count strip stays away: no second count, and nothing pushes the rows down on the click that narrowed them. The strip still comes back to carry Load more when the source reports more."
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
		title="fetching — the throbber"
		note="A background fill is running. The track above the rows is reserved whenever a caller reports fetch activity at all, so the bar arriving never shifts the rows — and rows stay on screen throughout, which is the same promise `refreshing` makes."
		frame={false}
	>
		<Surface.Root {descriptor} browse={staticBrowse()}>
			<Surface.List status="refreshing" fetching />
		</Surface.Root>
	</Case>

	<Case
		title="truncated — load more"
		note="The count strip's trailing slot, shown only when the source reports more behind its cap. Reset is NOT here: it lives in the filter panel, while a narrowed count over a truncated set is where 'there may be more matches than these' needs its remedy."
		frame={false}
	>
		<Surface.Root {descriptor} browse={staticBrowse({ q: 'a' })}>
			<Surface.List status="ready" hasMore onloadmore={() => {}} />
		</Surface.Root>
	</Case>

	<Case
		title="aged — the 'as of' band"
		note="'As of', never a warning: old is not stale, and a set nobody has changed in an hour is an hour old and correct. It appears only past `staleAfter` (a minute by default, forced here) so a surface keeping up spends nothing on it — an indicator that fires constantly is one people learn to ignore. Bottom, because it is ambient status rather than something you reach for."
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
		title="grouped — one level"
		note="Sections are presentation partitioning, run AFTER sort: rows keep title order inside each group, groups keep first-appearance order (which inherits the sort — these authors are alphabetical by their first title, not by name). The header count is the group's VISIBLE rows."
		frame={false}
	>
		<Surface.Root descriptor={groupedByAuthor} browse={staticBrowse()}>
			<Surface.List status="ready" />
		</Surface.Root>
	</Case>

	<Case
		title="grouped — two levels"
		note="Hearth's taxonomy shape. The outer level supplies `compare` (chronological eras), the inner keeps first-appearance. Hierarchy = typography (heading vs kicker) + one-directional indentation: each header at its level's edge, every row one step past the DEEPEST level — content always right of its label. The row inset is a surface CONSTANT (sections are uniform depth, unlike trees), which is why rows never carry depth data. Le Guin appears under two eras here but was ONE group in the previous case."
		frame={false}
	>
		<Surface.Root descriptor={groupedByEraAuthor} browse={staticBrowse()}>
			<Surface.List status="ready" />
		</Surface.Root>
	</Case>

	<Case
		title="grouped — narrowing empties groups"
		note="Empty groups DO NOT EXIST: sections are emitted from actual rows, so a search that excludes an author removes the header with the rows. {groupedRows.length} rows exist; only Butler's survives the query. Absence stays neutral — no header skeleton."
		frame={false}
	>
		<Surface.Root descriptor={groupedByAuthor} browse={staticBrowse({ q: 'kindred' })}>
			<Surface.List status="ready" />
		</Surface.Root>
	</Case>

	<Case
		title="grouped — custom header snippet"
		note="The `group` snippet replaces the default header, for aggregates it can't know about — here a year span read from the entry's rows. The rows themselves keep the default rendering."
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

	<Case
		title="grouped + windowed — 600 rows"
		note="Past the windowing threshold headers become windowed entries like any row, measured by the same ResizeObserver. This is also why sticky headers are deliberately not offered: position:sticky dies inside a translateY-positioned entry — a structural conflict, not an oversight."
		frame={false}
	>
		<!-- Height bounded from OUTSIDE the surface: `h-80` on the List itself
		     would lose to its own flex-1 (a non-auto flex-basis wins the main
		     axis), the container would stretch to content, nothing would clip,
		     and windowing — which engages only when it clips — would stay
		     neutral. App layouts bound surfaces the same way. -->
		<div class="h-80">
			<Surface.Root descriptor={bigGroupedDescriptor} browse={staticBrowse()}>
				<Surface.List status="ready" />
			</Surface.Root>
		</div>
	</Case>

	<Case
		title="custom row snippet"
		note="The escape hatch. /catalog uses exactly this for expandable rows rather than forking the component."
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
</div>
