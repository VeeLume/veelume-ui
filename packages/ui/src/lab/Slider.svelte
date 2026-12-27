<script lang="ts">
	/**
	 * A value between two ends that is found by trying: how bright, how far, how much.
	 * What has to be exact is typed, in a `NumberInput`.
	 *
	 * Stateless like the switch: shows `value`, reports the next one. The arrow keys go
	 * a step, Page Up and Down further, Home and End to the ends.
	 */
	import { tick } from 'svelte';
	import { getKitContext } from '../context/index.js';
	import { decimalsOf, shareOf } from './slider.js';

	let {
		label,
		value,
		min = 0,
		max = 1,
		step = 0.01,
		text = undefined,
		disabled = false,
		onchange = undefined,
		onsettle = undefined,
		class: klass = ''
	}: {
		label: string;
		value: number;
		min?: number;
		max?: number;
		step?: number;
		/** How the value is written: with its unit, or as a word. The number itself by
		 *  default, with as many decimals as a step has. */
		text?: (value: number) => string;
		disabled?: boolean;
		/** Every move. */
		onchange?: (next: number) => void;
		/** Once it is let go, for what is too slow to follow every move. */
		onsettle?: (next: number) => void;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const digits = $derived(decimalsOf(step));
	const written = $derived(
		text?.(value) ??
			kit.format.number(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })
	);

	async function move(e: { currentTarget: HTMLInputElement }) {
		const input = e.currentTarget;
		onchange?.(input.valueAsNumber);
		// The browser moved it before anyone agreed to it.
		await tick();
		if (input.valueAsNumber !== value) input.value = String(value);
	}
</script>

<label class="grid min-w-0 text-sm {disabled ? 'text-muted-foreground' : ''} {klass}">
	<span class="flex min-w-0 items-baseline gap-3">
		<span class="min-w-0 flex-1 wrap-break-word">{label}</span>
		<span class="shrink-0 tabular-nums text-muted-foreground">{written}</span>
	</span>
	<input
		type="range"
		class="vk-range"
		style:--share={shareOf(value, min, max)}
		aria-label={label}
		aria-valuetext={written}
		{min}
		{max}
		{step}
		{disabled}
		{value}
		oninput={move}
		onchange={(e) => onsettle?.(e.currentTarget.valueAsNumber)}
	/>
</label>
