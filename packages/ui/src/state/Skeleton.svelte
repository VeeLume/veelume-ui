<script lang="ts">
	/**
	 * What will be here, drawn by the parts that will draw it: `sample` holds the
	 * real parts with stand-in values (`sampleRows`), and every text in them
	 * becomes a bar. So the lines are where they will be, and nothing jumps.
	 *
	 * A short wait shows nothing, and once the bars are there they stay for a
	 * moment. Where no part matches what is coming, use `Loading`.
	 */
	import type { Snippet } from 'svelte';
	import { fills } from '../card/fill.js';
	import { getKitContext } from '../context/index.js';
	import { createWaiting } from './waiting.svelte.js';

	let {
		on,
		sample,
		class: klass = '',
		children
	}: {
		/** Nothing to show yet. Not while something on screen is refreshed. */
		on: boolean;
		sample: Snippet;
		class?: string;
		children?: Snippet;
	} = $props();

	const kit = getKitContext();
	const waiting = createWaiting(() => on);
	const full = fills() ? 'flex min-h-0 min-w-0 flex-1 flex-col' : '';
</script>

{#if on || waiting.shown}
	<div role="status" class="{full} {klass}">
		<span class="sr-only">{kit.labels.loading()}</span>
		<div class="vk-waiting {full} {waiting.shown ? '' : 'invisible'}" aria-hidden="true" inert>
			{@render sample()}
		</div>
	</div>
{:else}
	{@render children?.()}
{/if}
