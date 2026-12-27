<script lang="ts">
	/**
	 * The way to a number, small and under it. It has no scale, because the number says
	 * the value; without one beside it, use `LineChart`.
	 */
	import type { FigureUnit } from '../format/figure.js';
	import Plot from './Plot.svelte';
	import type { ChartPoint } from './types.js';

	let {
		label,
		points,
		values,
		kind = undefined,
		digits = undefined,
		unit = undefined,
		height = undefined,
		empty = undefined,
		class: klass = ''
	}: FigureUnit & {
		/** What is shown, for a screen reader: "Sales per month". */
		label: string;
		/** What each value is of: its day, its week. */
		points: readonly (string | ChartPoint)[];
		values: readonly (number | null)[];
		height?: number;
		empty?: string;
		class?: string;
	} = $props();
</script>

<Plot
	bare
	{label}
	{points}
	{height}
	{empty}
	series={[{ label, values }]}
	figure={{ kind, digits, unit }}
	class={klass}
/>
