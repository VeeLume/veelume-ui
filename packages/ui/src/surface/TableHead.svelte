<script lang="ts" generics="R extends Row">
	/** The headings of a table. A press sorts by the column, down with the second and
	 *  not at all with the third; with Shift the others keep sorting before it.
	 *  Internal. */
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import type { Column } from '../table/types.js';
	import { getSurfaceContext } from './context.js';
	import type { Row } from './types.js';

	let {
		columns,
		tracks,
		rights,
		lead,
		height = $bindable(0)
	}: {
		columns: readonly Column<R>[];
		tracks: string;
		rights: readonly boolean[];
		/** Room the rows keep before the first text, in rem. */
		lead: number;
		height?: number;
	} = $props();

	const s = getSurfaceContext<R>();
	const kit = getKitContext();
	const keys = $derived(s.sortKeys);
</script>

{#snippet words(c: Column<R>, at: number, right: boolean)}
	{#if right && at >= 0}{@render arrow(at)}{/if}
	<span class="min-w-0">
		<span class="block truncate">{c.label}</span>
		{#if c.note}<span class="block truncate font-normal">{c.note}</span>{/if}
	</span>
	{#if !right && at >= 0}{@render arrow(at)}{/if}
{/snippet}

{#snippet arrow(at: number)}
	<span class="flex shrink-0 items-center text-primary">
		<Icon icon={keys[at]?.down ? 'sortedDown' : 'sortedUp'} weight="fill" />
		{#if keys.length > 1}<span class="tabular-nums">{at + 1}</span>{/if}
	</span>
{/snippet}

<div role="rowgroup" class="sticky top-0 z-3 bg-card" bind:offsetHeight={height}>
	<div
		role="row"
		class="vk-line relative grid min-h-(--row) items-stretch bg-card pr-2 text-sm"
		style:grid-template-columns={tracks}
	>
		{#each columns as c, i (c.id)}
			{@const at = keys.findIndex((k) => k.id === c.id)}
			{@const right = rights[i] ?? false}
			<div
				role="columnheader"
				aria-sort={at < 0 ? undefined : keys[at]?.down ? 'descending' : 'ascending'}
				class="flex min-w-0 {i === 0
					? 'sticky left-0 z-1 bg-card group-data-scrolled/table:shadow-[1px_0_0_var(--border)]'
					: ''}"
			>
				{#if c.sort === false}
					<span
						class="flex w-full min-w-0 items-center px-2 text-xs font-medium text-muted-foreground
						       {right ? 'justify-end text-right' : ''}"
						class:pl-(--pad)={i === 0}
						data-tip={c.hint}
					>
						{@render words(c, -1, right)}
					</span>
				{:else}
					<button
						type="button"
						class="flex w-full min-w-0 cursor-pointer items-center gap-1 px-2 text-xs font-medium
						       hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring
						       focus-visible:outline-none focus-visible:ring-inset
						       {at < 0 ? 'text-muted-foreground' : 'text-foreground'}
						       {right ? 'justify-end text-right' : 'text-left'}"
						style:padding-left={i === 0 ? `calc(var(--pad) + ${lead}rem)` : undefined}
						data-tip={c.hint ?? kit.labels.sortHint()}
						onclick={(e) => s.sortBy(c.id, e.shiftKey)}
					>
						{@render words(c, at, right)}
					</button>
				{/if}
			</div>
		{/each}
	</div>
</div>
