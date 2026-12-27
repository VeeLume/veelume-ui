<script lang="ts" module>
	/** The comparisons, told apart by their dashes, since all of them are grey. */
	const DASHES = ['5 4', '2 3', '9 3 2 3'];

	let ruler: CanvasRenderingContext2D | null = null;
	/** The width of the widest text, as the browser will draw it. */
	function widest(texts: readonly string[], like: HTMLElement): number {
		ruler ??= document.createElement('canvas').getContext('2d');
		if (!ruler) return Math.max(0, ...texts.map((t) => t.length * 7));
		const { fontSize, fontFamily } = getComputedStyle(like);
		ruler.font = `${fontSize} ${fontFamily}`;
		return Math.ceil(Math.max(0, ...texts.map((t) => ruler!.measureText(t).width)));
	}
</script>

<script lang="ts">
	/**
	 * What every chart shares: the scale, the labels, the legend, and the card with the
	 * values at one place. Internal; `BarChart`, `LineChart`, `Sparkline` and
	 * `Distribution` say what is drawn.
	 *
	 * For the keyboard and a screen reader it is a slider along the bottom: the arrow
	 * keys go from place to place, and each says its values.
	 */
	import { fills } from '../card/fill.js';
	import { getKitContext } from '../context/index.js';
	import { writeFigure, type FigureUnit } from '../format/figure.js';
	import { place } from '../popup/place.js';
	import { placeOn } from '../measure/types.js';
	import { look } from '../tooltip/look.js';
	import {
		axisOf,
		barWidth,
		isValue,
		labelsThatFit,
		lastValued,
		runsOf,
		writeTick,
		type ChartPoint,
		type ChartSeries
	} from './types.js';

	const fill = fills();
	let {
		label,
		points,
		series,
		first = 'line',
		figure = {},
		height: given = undefined,
		bare = false,
		edges = undefined,
		mark = undefined,
		empty = undefined,
		onpick = undefined,
		class: klass = ''
	}: {
		label: string;
		points: readonly (string | ChartPoint)[];
		/** The first is the thing itself, the others are what it is compared with. */
		series: readonly ChartSeries[];
		first?: 'line' | 'bars';
		figure?: FigureUnit;
		/** Of the drawing. Without one, the height of its card on a dashboard. */
		height?: number;
		/** The shape alone, beside a number that says the value. */
		bare?: boolean;
		/** The borders of the places, named instead of the places: one more than those. */
		edges?: readonly string[];
		/** One value on the bottom, from 0 to 1 of its length. */
		mark?: { at: number; label: string };
		empty?: string;
		onpick?: (index: number) => void;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const full = $derived(fill === 'row' ? !bare : fill === 'place' && given === undefined);
	/** What it asks for: on a dashboard next to nothing, since its card has a height. */
	const least = $derived(fill === 'row' ? (given ?? 160) : bare ? 20 : 40);
	let room = $state(0);
	const under = $derived(bare ? 0 : 20);
	const height = $derived(
		full && room ? Math.max(least, room - under) : (given ?? (bare ? 40 : 160))
	);
	const at = $derived(points.map((p): ChartPoint => (typeof p === 'string' ? { label: p } : p)));
	const count = $derived(at.length);
	const all = $derived(series.flatMap((s) => s.values.slice(0, count)));
	const some = $derived(all.some(isValue));
	const axis = $derived(axisOf(all, bare ? 1 : Math.max(2, Math.round(height / 40)), figure));
	const scale = $derived(
		bare
			? {
					min: Math.min(0, ...all.filter(isValue)),
					max: Math.max(0, ...all.filter(isValue)) || 1
				}
			: axis
	);
	const ticks = $derived(
		bare ? [] : axis.ticks.map((v) => ({ v, text: writeTick(v, axis, figure, kit.format) }))
	);

	// ── where things stand, in pixels ────────────────────────────────────────
	let plot = $state<HTMLElement | null>(null);
	let width = $state(0);
	const left = $derived(
		bare || !plot
			? 0
			: widest(
					ticks.map((t) => t.text),
					plot
				) + 8
	);
	const top = $derived(bare ? 5 : mark ? 26 : 8);
	const bottom = $derived(height - (bare ? 2 : 1));
	const slot = $derived(count ? Math.max(0, width - left) / count : 0);
	const x = (i: number) =>
		!bare ? left + slot * (i + 0.5) : count > 1 ? 1 + (i * (width - 6)) / (count - 1) : width / 2;
	const y = (v: number) => bottom - placeOn(scale, v) * (bottom - top);
	const thick = $derived(edges ? Math.max(1, slot - 2) : barWidth(slot));

	/** Rounded at its end and square on the zero line, up or down. */
	function bar(i: number, v: number) {
		const from = y(0);
		const to = y(v);
		const r = Math.min(4, thick / 2, Math.abs(to - from));
		const back = to < from ? r : -r;
		const a = x(i) - thick / 2;
		return `M${a} ${from}V${to + back}Q${a} ${to} ${a + r} ${to}H${a + thick - r}Q${a + thick} ${to} ${a + thick} ${to + back}V${from}Z`;
	}
	const trace = (run: readonly number[], values: readonly (number | null)[]) =>
		run.map((i) => `${x(i)},${y(values[i] ?? 0)}`).join(' ');
	/** Over bars a line reaches past the outer ones, so it does not end in the middle
	 *  of a bar and cut it in half. */
	function over(run: readonly number[], values: readonly (number | null)[]) {
		if (first !== 'bars') return trace(run, values);
		const last = run[run.length - 1];
		const out = Math.min(slot / 2, thick / 2 + 4);
		return `${x(run[0]) - out},${y(values[run[0]] ?? 0)} ${trace(run, values)} ${x(last) + out},${y(values[last] ?? 0)}`;
	}

	const names = $derived.by(() => {
		if (bare || !plot || !width) return [];
		const texts = edges ?? at.map((p) => p.label);
		const room = widest(texts, plot);
		const placed = labelsThatFit(texts, slot, room + 10).map((i) => {
			const text = texts[i];
			const middle = edges ? left + slot * i : x(i);
			const half = widest([text], plot!) / 2;
			return { i, text, half, x: Math.min(width - half, Math.max(half, middle)) };
		});
		// One at the end moves inwards to stay whole, and its neighbour gives way to it.
		return placed.filter((l, n) => {
			const next = placed[n + 1];
			return !next || n === 0 || l.x + l.half + 6 <= next.x - next.half;
		});
	});

	// ── the place that is read ───────────────────────────────────────────────
	let read = $state<number | null>(null);
	let card = $state<HTMLElement | null>(null);
	let placed = $state(false);
	let inLink = $state(false);
	$effect(() => {
		inLink = !!plot?.closest('a');
	});
	$effect(() => {
		if (read !== null && read >= count) read = null;
	});

	const say = (v: number | null | undefined) =>
		isValue(v) ? writeFigure(v, figure, kit.format) : kit.labels.noValue();
	const nameAt = (i: number) => at[i]?.title ?? at[i]?.label ?? '';
	const told = (i: number) =>
		[
			nameAt(i),
			...series.map((s) => (series.length > 1 ? `${s.label} ` : '') + say(s.values[i]))
		].join(', ');
	const settled = $derived(read ?? lastValued(series));

	function point(e: PointerEvent & { currentTarget: HTMLElement }) {
		const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
		const i = bare
			? Math.round(((px - 1) / (width - 6)) * (count - 1))
			: Math.floor((px - left) / slot);
		read = Math.min(count - 1, Math.max(0, i));
	}
	function press(e: KeyboardEvent) {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		if (e.key === 'Escape') {
			if (read === null) return;
			read = null;
		} else if ((e.key === 'Enter' || e.key === ' ') && onpick) onpick(settled);
		else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') read = Math.min(count - 1, settled + 1);
		else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') read = Math.max(0, settled - 1);
		else if (e.key === 'Home') read = 0;
		else if (e.key === 'End') read = count - 1;
		else return;
		e.preventDefault();
		e.stopPropagation();
	}

	$effect(() => {
		if (read === null || !card || !plot) {
			placed = false;
			return;
		}
		const on = plot;
		const middle = x(read);
		if (!card.matches(':popover-open')) card.showPopover();
		return place(
			{
				contextElement: on,
				getBoundingClientRect: () => {
					const r = on.getBoundingClientRect();
					return new DOMRect(r.left + middle, r.top + top, 0, bottom - top);
				}
			},
			card,
			{ side: 'right', gap: 12, onplaced: () => (placed = true) }
		);
	});
</script>

{#snippet key(i: number)}
	<svg width="14" height="8" class="vk-plot shrink-0" aria-hidden="true">
		{#if i === 0 && first === 'bars'}
			<rect x="3" width="8" height="8" rx="2" class="fill-primary" />
		{:else}
			<line
				x2="14"
				y1="4"
				y2="4"
				stroke-width="2"
				stroke-dasharray={i ? DASHES[(i - 1) % DASHES.length] : undefined}
				class={i ? 'stroke-muted-foreground' : 'stroke-primary'}
			/>
		{/if}
	</svg>
{/snippet}

{#snippet dot(i: number, v: number | null | undefined, own: boolean)}
	{#if isValue(v)}
		<circle
			cx={x(i)}
			cy={y(v)}
			r="4.5"
			stroke-width="2"
			class="stroke-card {own ? 'fill-primary' : 'fill-muted-foreground'}"
		/>
	{/if}
{/snippet}

{#snippet drawing()}
	{#if !some}
		<div
			class="flex items-center text-sm text-muted-foreground {bare
				? ''
				: 'justify-center border-b border-border'}"
			style="height:{height}px"
		>
			{empty ?? kit.labels.nothingYet()}
		</div>
	{:else}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div
			bind:this={plot}
			bind:clientWidth={width}
			role={inLink ? 'img' : 'slider'}
			tabindex={inLink ? undefined : 0}
			aria-label={inLink ? `${label}: ${told(lastValued(series))}` : label}
			aria-valuemin={inLink ? undefined : 1}
			aria-valuemax={inLink ? undefined : count}
			aria-valuenow={inLink ? undefined : settled + 1}
			aria-valuetext={inLink ? undefined : told(settled)}
			class="relative touch-pan-y rounded-sm text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring
			       {onpick && read !== null ? 'cursor-pointer' : ''}"
			style="height:{height + under}px"
			onpointermove={point}
			onpointerdown={point}
			onpointerleave={(e) => e.pointerType !== 'touch' && (read = null)}
			onfocus={(e) => e.currentTarget.matches(':focus-visible') && (read = settled)}
			onblur={() => (read = null)}
			onkeydown={press}
			onclick={() => read !== null && onpick?.(read)}
		>
			{#if width}
				<svg
					{width}
					height={height + under}
					class="vk-plot absolute inset-0 overflow-visible"
					aria-hidden="true"
				>
					{#each ticks as t (t.v)}
						<line
							x1={left}
							x2={width}
							y1={y(t.v)}
							y2={y(t.v)}
							class={t.v === 0 ? 'stroke-outline' : 'stroke-border'}
						/>
						<text
							x={left - 8}
							y={y(t.v)}
							dy="0.35em"
							text-anchor="end"
							class="fill-muted-foreground tabular-nums">{t.text}</text
						>
					{/each}
					{#if bare && scale.min < 0}
						<line x2={width} y1={y(0)} y2={y(0)} class="stroke-border" />
					{/if}

					{#if first === 'bars'}
						{#each series[0].values.slice(0, count) as v, i (i)}
							{#if isValue(v) && v !== 0}
								<path
									d={bar(i, v)}
									class="fill-primary {read === null || read === i ? '' : 'opacity-50'}"
								/>
							{/if}
						{/each}
					{/if}
					{#if read !== null && first !== 'bars'}
						<line x1={x(read)} x2={x(read)} y1={top} y2={bottom} class="stroke-outline" />
					{/if}
					{#each series.toReversed() as s, back (s.label)}
						{@const i = series.length - 1 - back}
						{#if i > 0 || first === 'line'}
							{#each runsOf(s.values.slice(0, count)) as run (run[0])}
								{#if run.length === 1 && first === 'line'}
									<circle
										cx={x(run[0])}
										cy={y(s.values[run[0]] ?? 0)}
										r="2.5"
										class={i ? 'fill-muted-foreground' : 'fill-primary'}
									/>
								{:else}
									{#if bare}
										<path
											d="M{x(run[0])},{y(0)}L{trace(run, s.values)} {x(run[run.length - 1])},{y(
												0
											)}Z"
											class="fill-primary/15"
										/>
									{:else if first === 'bars'}
										<!-- The ground around it, since grey on the bars is hard to see. -->
										<polyline
											points={over(run, s.values)}
											fill="none"
											stroke-width="4.5"
											stroke-linejoin="round"
											class="stroke-card"
										/>
									{/if}
									<polyline
										points={over(run, s.values)}
										fill="none"
										stroke-width={i ? 1.5 : 2}
										stroke-linejoin="round"
										stroke-linecap={i ? 'butt' : 'round'}
										stroke-dasharray={i ? DASHES[(i - 1) % DASHES.length] : undefined}
										class={i ? 'stroke-muted-foreground' : 'stroke-primary'}
									/>
								{/if}
							{/each}
						{/if}
					{/each}
					{#if read !== null}
						{#each series.toReversed() as s, back (s.label)}
							{@const own = back === series.length - 1}
							{#if !own || first === 'line'}{@render dot(read, s.values[read], own)}{/if}
						{/each}
					{:else if first === 'line'}
						{@render dot(lastValued(series), series[0].values[lastValued(series)], true)}
					{/if}

					{#if mark}
						{@const to = left + Math.min(1, Math.max(0, mark.at)) * (width - left)}
						{@const half = plot ? widest([mark.label], plot) / 2 + 2 : 0}
						<line
							x1={to}
							x2={to}
							y1={top - 6}
							y2={bottom}
							stroke-width="2"
							class="stroke-foreground"
						/>
						<text
							x={Math.min(width - half, Math.max(left + half, to))}
							y="12"
							text-anchor="middle"
							class="fill-foreground font-medium tabular-nums">{mark.label}</text
						>
					{/if}
					{#each names as n (n.i)}
						<text
							x={n.x}
							y={height + 15}
							text-anchor="middle"
							class="fill-muted-foreground tabular-nums">{n.text}</text
						>
					{/each}
				</svg>
			{/if}
		</div>
		{#if read !== null}
			<div
				bind:this={card}
				popover="manual"
				aria-hidden="true"
				class="{look} pointer-events-none max-w-72 px-2.5 py-1.5 {placed ? '' : 'invisible'}"
			>
				{#if series.length === 1}
					<p class="flex justify-between gap-4 tabular-nums">
						<span class="text-muted-foreground">{nameAt(read)}</span>
						<span class="font-medium whitespace-nowrap">{say(series[0].values[read])}</span>
					</p>
				{:else}
					<p class="font-medium">{nameAt(read)}</p>
					{#each series as s, i (s.label)}
						<p class="flex justify-between gap-4 tabular-nums">
							<span class="flex min-w-0 items-center gap-1.5 text-muted-foreground"
								>{@render key(i)}<span>{s.label}</span></span
							>
							<span class="whitespace-nowrap">{say(s.values[read])}</span>
						</p>
					{/each}
				{/if}
			</div>
		{/if}
	{/if}
{/snippet}

<div class="min-w-0 {full ? 'flex min-h-0 flex-1 flex-col' : ''} {klass}">
	{#if series.length > 1 && !bare}
		<ul
			class="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"
			aria-hidden="true"
		>
			{#each series as s, i (s.label)}
				<li class="flex min-w-0 items-center gap-1.5">{@render key(i)}<span>{s.label}</span></li>
			{/each}
		</ul>
	{/if}
	{#if full}
		<!-- Asks for no height of its own, so the chart cannot make its card higher. -->
		<div
			class="min-w-0 flex-1 [contain:size]"
			style="min-height:{least + under}px"
			bind:clientHeight={room}
		>
			{@render drawing()}
		</div>
	{:else}
		{@render drawing()}
	{/if}
</div>
