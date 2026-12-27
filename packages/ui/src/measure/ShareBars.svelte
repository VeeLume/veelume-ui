<script lang="ts">
	/**
	 * Several things under each other, each with how much of its whole: the hours of
	 * every person, the budget of every room. Names, bars and words stand in columns,
	 * so all bars begin and end at the same places.
	 *
	 * Without room for three columns a bar stands under its name.
	 */
	import { getKitContext } from '../context/index.js';
	import ShareBar from './ShareBar.svelte';
	import type { ShareRow } from './types.js';

	let {
		rows,
		class: klass = ''
	}: {
		rows: readonly ShareRow[];
		class?: string;
	} = $props();

	const kit = getKitContext();
	const wordsOf = ({ value, total = 1, text, missing }: ShareRow) =>
		value === null
			? (missing ?? kit.labels.unknown())
			: (text ?? kit.format.percent(total > 0 ? value / total : 0));
</script>

<div class="@container min-w-0 {klass}">
	<ul
		class="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 text-sm
		       @md:grid-cols-[minmax(0,auto)_minmax(6rem,1fr)_auto]"
	>
		{#each rows as r (r.key)}
			<li class="col-span-full grid grid-cols-subgrid items-center gap-y-1">
				<span class="min-w-0 wrap-break-word @md:max-w-48">
					{#if r.href}
						<a
							href={r.href}
							class="rounded-sm text-primary underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring
							       focus-visible:outline-none">{r.label}</a
						>
					{:else}{r.label}{/if}
				</span>
				<ShareBar
					value={r.value}
					total={r.total}
					label={r.label}
					text=""
					missing=""
					tone={r.tone}
					class="order-last col-span-full @md:order-none @md:col-span-1"
				/>
				<span class="text-right text-muted-foreground tabular-nums">{wordsOf(r)}</span>
			</li>
		{/each}
	</ul>
</div>
