<script lang="ts">
	import { Button, Segmented, StatusBadge } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';

	const densities = ['comfortable', 'compact', 'touch'] as const;
	const sizes = [
		['--control', 'Control'],
		['--row', 'Row'],
		['--row-double', 'Row of two lines'],
		['--bar', 'Bar']
	] as const;
	const spaces = [2, 4, 6, 8, 12, 16, 24, 32, 48];
	let choice = $state('list');
</script>

<Page
	title="Sizes and type"
	intro="A size is a whole set, and components take their heights and insets from it. Comfortable is the default, compact an option, and on a touch screen controls are drawn at 40 pixels and can be hit in 44."
>
	<Case
		title="The three sets"
		note="Side by side, whatever is chosen above. On a touch screen all three are the touch set."
		frame={false}
	>
		<div class="grid gap-3 lg:grid-cols-3">
			{#each densities as d (d)}
				<div data-density={d} class="overflow-hidden rounded-lg border border-border bg-card">
					<div class="vk-bar flex h-(--bar) items-center gap-2 border-b border-border px-(--pad)">
						<span class="flex-1 text-base font-semibold capitalize">{d}</span>
						<Button>Save</Button>
					</div>
					<div class="flex min-h-(--row) items-center gap-2 border-b border-border px-(--pad)">
						<span class="flex-1 text-sm">One line</span>
						<StatusBadge status="ok" map={{ ok: { label: () => 'Done', tone: 'success' } }} />
					</div>
					<div class="flex min-h-(--row-double) items-center border-b border-border px-(--pad)">
						<div>
							<div class="text-sm">Two lines</div>
							<div class="text-xs text-muted-foreground">With a caption under it</div>
						</div>
					</div>
					<div class="grid gap-(--gap) p-(--pad)">
						<input
							class="h-(--control) w-full rounded-md border border-input bg-field px-3 text-sm"
							placeholder="A field"
						/>
						<Segmented
							options={[
								{ value: 'list', label: 'List' },
								{ value: 'table', label: 'Table' }
							]}
							value={choice}
							onchange={(v) => (choice = v)}
						/>
					</div>
				</div>
			{/each}
		</div>
	</Case>

	<Case title="Heights" note="Of the size chosen above.">
		<div class="grid gap-2">
			{#each sizes as [name, label] (name)}
				<div class="flex items-center gap-3 text-sm">
					<span class="w-36">{label}</span>
					<span class="w-16 rounded-sm bg-accent" style:height="var({name})"></span>
					<code class="text-xs text-muted-foreground">{name}</code>
				</div>
			{/each}
		</div>
	</Case>

	<Case title="Type" note="Three sizes. Weight does the rest, and headings are in sentence case.">
		<div class="grid gap-2">
			<p class="text-base font-semibold">Title of a page or a dialog</p>
			<p class="text-sm font-semibold">Heading of a card or a section</p>
			<p class="text-sm">Body text, and every value</p>
			<p class="text-sm text-muted-foreground">Muted, for what stands beside a value</p>
			<p class="text-xs text-muted-foreground">Caption under a title or a field</p>
			<p class="text-sm tabular-nums">1.111,10 and 8.888,80 are equally wide in a column</p>
		</div>
	</Case>

	<Case title="Corners" note="By what they round. Only a status badge is a pill.">
		<div class="flex flex-wrap gap-4 text-xs">
			<div class="grid h-14 w-32 place-items-center rounded-sm border border-outline">
				Control, 4
			</div>
			<div class="grid h-14 w-32 place-items-center rounded-md border border-outline">Field, 6</div>
			<div class="grid h-14 w-32 place-items-center rounded-lg border border-outline">Card, 8</div>
		</div>
	</Case>

	<Case title="Space" note="Gaps and insets take one of these, nothing between.">
		<div class="flex flex-wrap items-end gap-4 text-xs text-muted-foreground">
			{#each spaces as s (s)}
				<div class="grid justify-items-center gap-1">
					<span class="bg-primary" style:width="{s}px" style:height="{s}px"></span>{s}
				</div>
			{/each}
		</div>
	</Case>
</Page>
