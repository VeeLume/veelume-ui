<script lang="ts">
	/**
	 * How something went, over more places than bars have room for. A line breaks where
	 * a value is missing.
	 *
	 * One line is the point and wears the accent; the others are what it is compared
	 * with, grey and dashed. More than three of those are a table.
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
	first="line"
	{label}
	{points}
	{series}
	{height}
	{empty}
	{onpick}
	figure={{ kind, digits, unit }}
	class={klass}
/>
