<script lang="ts">
	/**
	 * How often which value comes up: how long orders take, how heavy pieces are. The
	 * bars touch, because one begins where the other ends.
	 *
	 * `value` marks a single one among them, so it can be seen whether it is unusual.
	 */
	import { getKitContext } from '../context/index.js';
	import { writeFigure, type FigureUnit } from '../format/figure.js';
	import { placeOn } from '../measure/types.js';
	import Plot from './Plot.svelte';
	import type { ChartBucket } from './types.js';

	let {
		label,
		buckets,
		value = undefined,
		kind = undefined,
		digits = undefined,
		unit = undefined,
		height = 120,
		empty = undefined,
		class: klass = ''
	}: FigureUnit & {
		/** What is shown, for a screen reader: "Sales per month". */
		label: string;
		/** Side by side and equally wide. `bucketsOf(values)` makes them. */
		buckets: readonly ChartBucket[];
		value?: number | null;
		height?: number;
		empty?: string;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const say = $derived((v: number) => writeFigure(v, { kind, digits, unit }, kit.format));
	const short = $derived((v: number) => (unit ? kit.format.number(v) : say(v)));
	/** A bar for each value has its name below it, not one at each border. */
	const single = $derived(!!buckets.length && buckets.every((b) => b.last === b.from));
	const ends = $derived({ min: buckets[0]?.from ?? 0, max: buckets.at(-1)?.to ?? 1 });
</script>

<Plot
	first="bars"
	{label}
	{height}
	{empty}
	points={buckets.map((b) => ({
		label: say(b.from),
		title: single
			? say(b.from)
			: kit.labels.fromTo({ from: short(b.from), to: say(b.last ?? b.to) })
	}))}
	edges={buckets.length && !single
		? [...buckets.map((b) => say(b.from)), say(ends.max)]
		: undefined}
	series={[{ label, values: buckets.map((b) => b.count) }]}
	mark={value === null || value === undefined || !buckets.length
		? undefined
		: {
				// A whole value stands in the middle of its place.
				at: placeOn(ends, buckets[0].last === undefined ? value : value + 0.5),
				label: say(value)
			}}
	class={klass}
/>
