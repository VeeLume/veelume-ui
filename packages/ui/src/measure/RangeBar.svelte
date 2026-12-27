<script lang="ts">
	/**
	 * From the smallest to the largest on a scale, with one value marked: the
	 * usual price, the most common weight. It only says something beside others on
	 * the same scale, so every bar of a list gets the same `Scale` object, and one
	 * `RangeAxis` stands above or below them in the same column.
	 */
	import { getKitContext } from '../context/index.js';
	import { fillOf } from '../theme/tones.js';
	import type { Tone } from '../theme/types.js';
	import { placeOn, type Scale } from './types.js';

	let {
		scale,
		from,
		to,
		mark = undefined,
		label,
		format = undefined,
		tone = 'primary',
		class: klass = ''
	}: {
		scale: Scale;
		from: number;
		to: number;
		/** The one value that matters most between them. */
		mark?: number;
		/** What is shown, for a screen reader, which adds the values. */
		label: string;
		format?: (value: number) => string;
		tone?: Tone;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const say = $derived(format ?? ((v: number) => kit.format.number(v)));
	const look = $derived(fillOf(tone));
	const start = $derived(placeOn(scale, Math.min(from, to)) * 100);
	const end = $derived(placeOn(scale, Math.max(from, to)) * 100);
	const told = $derived(
		[
			`${label}: ${kit.labels.fromTo({ from: say(from), to: say(to) })}`,
			mark === undefined ? '' : say(mark)
		]
			.filter(Boolean)
			.join(', ')
	);
</script>

<div class="relative h-3 min-w-16 {klass}" role="img" aria-label={told} data-tip={told}>
	<span data-track class="absolute inset-x-0 top-1 h-1 rounded-sm bg-muted"></span>
	{#each scale.ticks ?? [] as t (t)}
		<span class="absolute inset-y-0 w-px bg-border" style="left:{placeOn(scale, t) * 100}%"></span>
	{/each}
	<!-- Never thinner than the mark, so a single value is still a bar. -->
	<span
		class="absolute top-1 h-1 min-w-1 rounded-sm opacity-60 {look.class}"
		style="left:min({start}%, 100% - 4px);width:{end - start}%;{look.style ?? ''}"
	></span>
	{#if mark !== undefined}
		<span
			class="absolute inset-y-0 w-[3px] -translate-x-1/2 rounded-[1px] ring-1 ring-card {look.class}"
			style="left:{placeOn(scale, mark) * 100}%;{look.style ?? ''}"
		></span>
	{/if}
</div>
