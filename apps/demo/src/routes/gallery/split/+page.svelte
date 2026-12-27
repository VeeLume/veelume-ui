<script lang="ts">
	import { PageHeader, Surface } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import { descriptor, staticBrowse } from '$lib/gallery/fixtures.svelte';

	let collapsed = $state(false);
	let narrowly = $state<string | null>('b');
</script>

<div class="grid max-w-4xl gap-6">
	<h1 class="text-lg font-semibold">Surface.Split</h1>
	<p class="-mt-4 text-sm text-muted-foreground">
		A list and the open record, side by side where both have room. Its own width decides and not the
		window’s, so a sidebar beside it counts. Where they have no room they take turns, and picking a
		record makes the list step aside.
	</p>

	<Case
		title="collapsible list"
		note="One control, one position — Surface.Supporting's model mirrored. The panel glyph leads the list header; collapsed, the list folds into a 48px rail with the same glyph in exactly the same spot, so hiding and showing never move the target. It replaced a docked edge tab that reserved nothing and that nobody could find. Controlled like Switch; omit `oncollapse` and neither control exists. Only while both have room, since otherwise they already take turns being the whole page."
		frame={false}
	>
		<div class="h-56">
			<Surface.Root
				{descriptor}
				browse={staticBrowse()}
				selected="b"
				{collapsed}
				oncollapse={(next) => (collapsed = next)}
			>
				<Surface.Split>
					{#snippet list()}
						<Surface.List status="ready"></Surface.List>
					{/snippet}
					{#snippet detail()}
						<div class="grid h-full place-items-center rounded-lg border border-border bg-card">
							<p class="text-sm text-muted-foreground">
								{collapsed
									? 'Full width — click the rail to bring the list back.'
									: 'Click the panel icon in the list header.'}
							</p>
						</div>
					{/snippet}
				</Surface.Split>
			</Surface.Root>
		</div>
	</Case>

	<Case title="list + detail — nothing selected" frame={false}>
		<div class="h-56">
			<Surface.Root {descriptor} browse={staticBrowse()}>
				<Surface.Split>
					{#snippet list()}<Surface.List status="ready" />{/snippet}
					{#snippet detail()}
						<div class="grid h-full place-items-center rounded-lg border border-border bg-card">
							<p class="text-sm text-muted-foreground">Pick a record.</p>
						</div>
					{/snippet}
				</Surface.Split>
			</Surface.Root>
		</div>
	</Case>

	<Case title="list + detail — selected" frame={false}>
		<div class="h-56">
			<!-- `selected` lives on Root: which pane a narrow screen shows and which
			     row the list highlights are one fact, not two props. -->
			<Surface.Root {descriptor} browse={staticBrowse()} selected="b">
				<Surface.Split>
					{#snippet list()}<Surface.List status="ready" />{/snippet}
					{#snippet detail()}
						<div class="h-full rounded-lg border border-border bg-card p-3 text-sm">
							Use of Weapons
						</div>
					{/snippet}
				</Surface.Split>
			</Surface.Root>
		</div>
	</Case>

	<Case
		title="detail only — archetype E"
		note="The list snippet is simply omitted and the detail takes the full width. No second shell. Note though: /preferences ended up NOT using Split at all — a solo record is the record form with nothing around it, so this case documents that omission works, not that it is the right tool there."
		frame={false}
	>
		<div class="h-40">
			<Surface.Root {descriptor} browse={staticBrowse()}>
				<Surface.Split>
					{#snippet detail()}
						<div class="h-full rounded-lg border border-border bg-card p-3 text-sm">
							One record, full width.
						</div>
					{/snippet}
				</Surface.Split>
			</Surface.Root>
		</div>
	</Case>

	<Case
		title="too narrow for both"
		note="The same as the one above, in 36rem. The record takes the place of the list."
		frame={false}
	>
		<div class="grid h-56 max-w-xl">
			<Surface.Root {descriptor} browse={staticBrowse()} selected={narrowly}>
				<Surface.Split>
					{#snippet list()}<Surface.List
							status="ready"
							onselect={(r) => (narrowly = r.key)}
						/>{/snippet}
					{#snippet detail()}
						<div class="h-full overflow-hidden rounded-lg border border-border bg-card">
							<PageHeader title="Use of Weapons" onback={() => (narrowly = null)} />
						</div>
					{/snippet}
				</Surface.Split>
			</Surface.Root>
		</div>
	</Case>

	<Case title="list only" note="Omit the detail snippet and the list keeps the pane." frame={false}>
		<div class="h-40">
			<Surface.Root {descriptor} browse={staticBrowse()}>
				<Surface.Split>
					{#snippet list()}<Surface.List status="ready" />{/snippet}
				</Surface.Split>
			</Surface.Root>
		</div>
	</Case>
</div>
