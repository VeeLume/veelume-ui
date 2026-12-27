<script lang="ts">
	/**
	 * Several stretches of one scale under each other: what suppliers asked over a
	 * year, how long each kind of job takes. Names, bars and values stand in columns,
	 * and the scale's values once above the bars.
	 *
	 * Without room for three columns a bar stands under its name.
	 */
	import { axisOf, writeTick } from '../chart/types.js';
	import { getKitContext } from '../context/index.js';
	import { writeFigure, type FigureUnit } from '../format/figure.js';
	import RangeAxis from './RangeAxis.svelte';
	import RangeBar from './RangeBar.svelte';
	import type { RangeRow, Scale } from './types.js';

	let {
		rows,
		scale = undefined,
		kind = undefined,
		digits = undefined,
		unit = undefined,
		class: klass = ''
	}: FigureUnit & {
		rows: readonly RangeRow[];
		/** Without one it goes from zero to the largest value, in round steps. */
		scale?: Scale;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const figure = $derived({ kind, digits, unit });
	const axis = $derived(
		axisOf(
			rows.flatMap((r) => [r.from, r.to]),
			4,
			figure
		)
	);
	const used = $derived(scale ?? axis);
	const say = (v: number) => writeFigure(v, figure, kit.format);
	const tick = $derived((v: number) => (scale ? say(v) : writeTick(v, axis, figure, kit.format)));
	const marked = $derived(rows.some((r) => r.mark !== undefined));
</script>

<div class="@container min-w-0 {klass}">
	<div
		class="grid items-center gap-x-4 gap-y-2 text-sm
		       {marked
			? 'grid-cols-[1fr_auto] @md:grid-cols-[minmax(0,auto)_minmax(8rem,1fr)_auto]'
			: 'grid-cols-1 @md:grid-cols-[minmax(0,auto)_minmax(8rem,1fr)]'}"
	>
		<RangeAxis scale={used} format={tick} class="col-span-full @md:col-span-1 @md:col-start-2" />
		{#each rows as r (r.key)}
			<div class="col-span-full grid grid-cols-subgrid items-center gap-y-1">
				<span class="min-w-0 wrap-break-word @md:max-w-48">{r.label}</span>
				<RangeBar
					scale={used}
					from={r.from}
					to={r.to}
					mark={r.mark}
					label={r.label}
					format={say}
					tone={r.tone}
					class="order-last col-span-full @md:order-none @md:col-span-1"
				/>
				{#if r.mark !== undefined}
					<span class="text-right tabular-nums">{say(r.mark)}</span>
				{/if}
			</div>
		{/each}
	</div>
</div>
