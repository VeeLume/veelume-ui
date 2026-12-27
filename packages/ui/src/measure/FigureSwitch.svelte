<script lang="ts" generics="K extends string">
	/**
	 * Figures that choose what is shown below them, a chart above all: the selected one
	 * opens into it. For the few numbers of one thing over the same time.
	 *
	 * It fills a card from edge to edge (`<Card flush>`). Three to five; more is a
	 * table.
	 */
	import type { Snippet } from 'svelte';
	import type { StatusTone } from '../theme/types.js';
	import Figure from './Figure.svelte';

	let {
		label,
		figures,
		selected = $bindable(),
		class: klass = '',
		children
	}: {
		/** What they choose, for a screen reader: "What the chart shows". */
		label: string;
		/** As a `Figure`. That one failed is said below, where there is room for it. */
		figures: readonly {
			key: K;
			label: string;
			value: string | null;
			missing?: string;
			note?: string;
			tone?: StatusTone;
		}[];
		selected: K;
		class?: string;
		children: Snippet<[K]>;
	} = $props();
</script>

<div class="flex min-w-0 flex-1 flex-col {klass}">
	<!-- The gaps are the lines between them, and the selected one covers the line below. -->
	<div role="group" aria-label={label} class="flex flex-wrap gap-px bg-border pb-px">
		{#each figures as { key, ...figure } (key)}
			{@const on = key === selected}
			<button
				type="button"
				aria-pressed={on}
				class="relative flex min-w-0 flex-[1_1_8.5rem] flex-col px-(--pad) py-2.5 text-left focus-visible:z-10
				       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none
				       focus-visible:ring-inset {on ? '-mb-px bg-card' : 'bg-background hover:bg-muted'}"
				onclick={() => (selected = key)}
			>
				{#if on}<span class="absolute inset-x-0 top-0 h-0.75 bg-primary"></span>{/if}
				<Figure {...figure} />
			</button>
		{/each}
	</div>
	<div class="flex min-h-0 min-w-0 flex-1 flex-col p-(--pad)">{@render children(selected)}</div>
</div>
