<script lang="ts">
	/**
	 * The filter trigger and its panel — sort options, every facet with its
	 * contextual count, and a reset.
	 *
	 * Its own component rather than part of a bar, because the thing it belongs to
	 * is the LIST, and the list is not always in the same bar. stibu reached the
	 * same factoring (`FilterPopover` + `FilterGroup`), and so did connect-neo
	 * (`ui/FilterPopover`, `ui/FilterGroup`, `ui/FilterFacet`) — two independent
	 * derivations of "the filter UI is a unit that travels".
	 *
	 * The badge is the active-filter count, which is also the reason the panel can
	 * be hidden by default: a narrowed list must never look like an unnarrowed one.
	 */
	import Icon from '../icon/Icon.svelte';
	import type { Snippet } from 'svelte';
	import Popup from '../popup/Popup.svelte';
	import { getKitContext } from '../context/index.js';
	import { getSurfaceContext } from './context.js';
	import SortChoice from './SortChoice.svelte';

	let {
		panel,
		class: klass = ''
	}: {
		/**
		 * App-supplied controls for the panel — VIEW options the descriptor
		 * cannot model, like a grouping toggle.
		 *
		 * Rendered with sort and before the facets, because the panel reads in
		 * two halves: how the list is ARRANGED (sort, grouping), then what it is
		 * NARROWED to (facets). A view control in the header would compete with
		 * search for the width the list actually needs.
		 */
		panel?: Snippet;
		class?: string;
	} = $props();

	const s = getSurfaceContext();
	const kit = getKitContext();

	const uid = $props.id();
	let open = $state(false);

	const activeCount = $derived(s.browse.activeCount);
</script>

<div class="relative shrink-0 {klass}">
	<button
		type="button"
		class="relative grid vk-control size-(--control) place-items-center rounded-md border border-input
		       bg-field transition-colors hover:bg-muted"
		aria-expanded={open}
		aria-label={activeCount ? kit.labels.filtersOn({ count: activeCount }) : kit.labels.filters()}
		data-tip={kit.labels.filters()}
		onclick={() => (open = !open)}
	>
		<Icon icon="filter" size="control" weight={activeCount ? 'fill' : 'regular'} />
		{#if activeCount}
			<span
				aria-hidden="true"
				class="absolute -top-1 -right-1 grid size-4 place-items-center rounded-full
				       bg-primary text-[0.6rem] text-primary-foreground">{activeCount}</span
			>
		{/if}
	</button>

	<!-- The dismissal semantics (outside click, Escape, focus return) and the
	     placement (flip/shift against the clipping ancestors) are the Popup
	     base's — this component states intent, below-start, and nothing else. -->
	<Popup
		{open}
		onclose={() => (open = false)}
		side="bottom"
		align="start"
		label={kit.labels.filters()}
		class="w-72 p-3"
	>
		<SortChoice class="mb-3" />

		{#if panel}
			<div class="mb-3">{@render panel()}</div>
		{/if}

		{#each s.facets as f (f.id)}
			<div class="mb-3">
				<div class="mb-1 text-xs font-medium text-muted-foreground">{f.label}</div>
				{#each f.options as opt (opt.value)}
					{@const picked = s.selectionOf(f).includes(opt.value)}
					{@const count = s.counts[f.id]?.[opt.value] ?? 0}
					<!-- What would leave nothing dims and stays where it is. The chosen one
					     of a single choice lets go when it is pressed again. -->
					<label
						class="flex cursor-pointer items-center gap-2 py-1 text-sm {count || picked
							? ''
							: 'text-muted-foreground opacity-60'}"
					>
						<input
							class="vk-check"
							type={f.mode === 'many' ? 'checkbox' : 'radio'}
							name="{uid}-{f.id}"
							checked={picked}
							onchange={() => {
								if (f.mode === 'many' || !picked) s.pick(f, opt.value);
							}}
							onclick={() => {
								if (f.mode === 'one' && picked) s.pick(f, opt.value);
							}}
						/>
						<span class="min-w-0 flex-1 wrap-break-word">{opt.label}</span>
						<span class="text-xs text-muted-foreground tabular-nums"
							>{kit.format.number(count)}</span
						>
					</label>
				{/each}
			</div>
		{/each}

		<button
			type="button"
			class="w-full rounded-md border border-input px-2 py-1 text-sm hover:bg-muted"
			onclick={() => s.browse.reset()}>{kit.labels.resetFilters()}</button
		>
	</Popup>
</div>
