<script lang="ts">
	/**
	 * How much of a whole: hours booked, shelves counted, budget spent. Its text
	 * stands beside it in room for a percentage. Bars under each other whose words
	 * are longer all get the same `textWidth`, or they end at different places.
	 *
	 * Not `Progress`, which is work that is running right now.
	 */
	import { getKitContext } from '../context/index.js';
	import { fillOf } from '../theme/tones.js';
	import type { Tone } from '../theme/types.js';
	import { shareOf } from './types.js';

	let {
		value,
		total = 1,
		label,
		text = undefined,
		missing = undefined,
		textWidth = '2.25rem',
		tone = 'primary',
		class: klass = ''
	}: {
		/** `null` when it is not known. */
		value: number | null;
		/** The whole. 1 when `value` is a share already. */
		total?: number;
		/** What is measured, for a screen reader: "Hours booked". */
		label: string;
		/** Beside the bar. The share in percent when left out, '' for none. */
		text?: string;
		missing?: string;
		/** The least room for the text, as a CSS width: '7rem'. */
		textWidth?: string;
		tone?: Tone;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const share = $derived(value === null ? 0 : shareOf(value, total));
	// The words keep the true share: 120% is a full bar that says 120%.
	const words = $derived(
		value === null
			? (missing ?? kit.labels.unknown())
			: (text ?? kit.format.percent(total > 0 ? value / total : 0))
	);
	const look = $derived(fillOf(tone));
</script>

<span
	class="flex min-w-0 items-center gap-2 {klass}"
	role="meter"
	aria-label={label}
	aria-valuemin={0}
	aria-valuemax={100}
	aria-valuenow={Math.round(share * 100)}
	aria-valuetext={words || undefined}
>
	<span data-track class="h-1.5 min-w-12 flex-1 overflow-hidden rounded-sm bg-muted">
		<span class="block h-full {look.class}" style="width:{share * 100}%;{look.style ?? ''}"></span>
	</span>
	{#if words}
		<span
			class="shrink-0 text-right text-xs text-muted-foreground tabular-nums"
			style:min-width={textWidth}>{words}</span
		>
	{/if}
</span>
