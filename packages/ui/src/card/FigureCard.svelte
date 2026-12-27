<script lang="ts">
	/**
	 * One figure with a card of its own, for a dashboard. With an `href` the whole card
	 * leads to where the number comes from.
	 *
	 * What it holds under the number, a `Sparkline` above all, takes the height that is
	 * left. Anywhere else several figures share a card (`Figures`).
	 */
	import type { ComponentProps } from 'svelte';
	import Figure from '../measure/Figure.svelte';

	let { href, class: klass = '', children, ...figure }: ComponentProps<typeof Figure> = $props();

	const look = 'flex min-w-0 flex-1 flex-col rounded-lg border border-border bg-card p-(--pad)';
</script>

{#snippet body()}
	<Figure {...figure} />
	{#if children}
		<div class="mt-2 flex min-h-0 flex-1 flex-col justify-end">{@render children()}</div>
	{/if}
{/snippet}

{#if href && !figure.failed}
	<a
		{href}
		class="{look} hover:border-outline hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring
		       focus-visible:outline-none {klass}">{@render body()}</a
	>
{:else}
	<div class="{look} {klass}">{@render body()}</div>
{/if}
