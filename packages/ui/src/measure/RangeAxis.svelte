<script lang="ts">
	/** The scale's values, once for all the `RangeBar`s in the same column. */
	import { getKitContext } from '../context/index.js';
	import { placeOn, ticksThatFit, type Scale } from './types.js';

	let {
		scale,
		format = undefined,
		room = 56,
		class: klass = ''
	}: {
		scale: Scale;
		format?: (value: number) => string;
		/** The pixels one tick's words need; those without room are left out. */
		room?: number;
		class?: string;
	} = $props();

	const kit = getKitContext();
	let width = $state(0);
	const ticks = $derived(ticksThatFit(scale, width, room));

	/** The outer ones stay inside the column. */
	const shift = (at: number) => (at <= 0.02 ? '0' : at >= 0.98 ? '-100%' : '-50%');
</script>

<div
	bind:clientWidth={width}
	class="relative h-4 min-w-16 text-xs text-muted-foreground tabular-nums {klass}"
	aria-hidden="true"
>
	{#each ticks as t (t)}
		{@const at = placeOn(scale, t)}
		<span
			class="absolute top-0 whitespace-nowrap"
			style="left:{at * 100}%;transform:translateX({shift(at)})"
			>{format ? format(t) : kit.format.number(t)}</span
		>
	{/each}
</div>
