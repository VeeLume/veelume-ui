<script lang="ts">
	/**
	 * What a whole is made of, side by side in one bar, with every part named and
	 * counted under it. A colour alone never says which part is which.
	 *
	 * In a row of a list the names stand once above the list: `legend={false}`
	 * there, and the bar still tells them to a screen reader and the pointer.
	 */
	import { getKitContext } from '../context/index.js';
	import { fillOf } from '../theme/tones.js';
	import { splitUp, type BarPart } from './types.js';

	let {
		parts,
		total = undefined,
		rest = undefined,
		label,
		format = undefined,
		legend = true,
		class: klass = ''
	}: {
		/** In the order they are drawn; keep it the same wherever they appear. */
		parts: readonly BarPart[];
		/** The whole, when the parts leave some of it over. */
		total?: number;
		/** What that rest is: "Not started". */
		rest?: string;
		/** What is split up, for a screen reader. */
		label: string;
		/** How a part's value is written; a plain number when left out. */
		format?: (value: number) => string;
		legend?: boolean;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const split = $derived(splitUp(parts, total));
	const say = $derived(format ?? ((v: number) => kit.format.number(v)));
	const names = $derived([
		...parts.map((p) => ({ key: p.key, label: p.label, value: say(p.value), tone: p.tone })),
		...(split.rest > 0
			? [{ key: '', label: rest ?? kit.labels.rest(), value: say(split.rest), tone: null }]
			: [])
	]);
	const told = $derived(names.map((n) => `${n.label} ${n.value}`).join(', '));
</script>

<div class="min-w-0 {klass}">
	<!-- The gap is the ground showing through, which parts two colours better
	     than a line would. -->
	<div
		class="flex h-2 gap-0.5 overflow-hidden rounded-sm {split.drawn.length ? '' : 'bg-muted'}"
		role="img"
		aria-label="{label}: {told}"
	>
		{#each split.drawn as { part, share } (part.key)}
			{@const look = fillOf(part.tone)}
			<span
				class="h-full min-w-0.5 {look.class}"
				style="flex:{share} 1 0;{look.style ?? ''}"
				data-tip="{part.label}: {say(part.value)}"
			></span>
		{/each}
		{#if split.rest > 0 && total}
			<span
				class="h-full bg-muted"
				style="flex:{split.rest / total} 1 0"
				data-tip="{rest ?? kit.labels.rest()}: {say(split.rest)}"
			></span>
		{/if}
	</div>
	{#if legend}
		<ul class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs" aria-hidden="true">
			{#each names as n (n.key)}
				{@const look = n.tone ? fillOf(n.tone) : { class: 'bg-muted', style: '' }}
				<li class="flex min-w-0 items-center gap-1.5">
					<span class="size-2 shrink-0 rounded-[2px] {look.class}" style={look.style}></span>
					<span class="min-w-0 text-muted-foreground">{n.label}</span>
					<span class="shrink-0 tabular-nums">{n.value}</span>
				</li>
			{/each}
		</ul>
	{/if}
</div>
