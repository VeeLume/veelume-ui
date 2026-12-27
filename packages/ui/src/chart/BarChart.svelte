<script lang="ts">
	/**
	 * Amounts side by side: one bar for each day, month or shop. Comparisons are lines
	 * over the bars.
	 *
	 * For names longer than a word a list with a `ShareBar` in each row reads better.
	 */
	import type { FigureUnit } from '../format/figure.js';
	import Plot from './Plot.svelte';
	import type { ChartPoint, ChartSeries } from './types.js';

	let {
		label,
		points,
		series,
		kind = undefined,
		digits = undefined,
		unit = undefined,
		height = undefined,
		empty = undefined,
		onpick = undefined,
		class: klass = ''
	}: FigureUnit & {
		/** What is shown, for a screen reader: "Sales per month". */
		label: string;
		/** Along the bottom, in order. Those without room are left out, not cut. */
		points: readonly (string | ChartPoint)[];
		/** The first is the thing itself. The others are what it is compared with. */
		series: readonly ChartSeries[];
		/** Of the drawing, in pixels, without the labels under it. */
		height?: number;
		/** Why there is nothing, when "Nothing yet" is not the reason. */
		empty?: string;
		/** A place was clicked, or Enter pressed on it. */
		onpick?: (index: number) => void;
		class?: string;
	} = $props();
</script>

<Plot
	first="bars"
	{label}
	{points}
	{series}
	{height}
	{empty}
	{onpick}
	figure={{ kind, digits, unit }}
	class={klass}
/>
