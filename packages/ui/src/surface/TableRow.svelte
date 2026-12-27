<script lang="ts" generics="R extends Row">
	/** A row whose values stand in columns. The whole row leads to its record, except
	 *  where a cell has something of its own to press. Internal. */
	import type { Snippet } from 'svelte';
	import { getKitContext } from '../context/index.js';
	import FailedRow from '../state/FailedRow.svelte';
	import Cell from '../table/Cell.svelte';
	import type { Column } from '../table/types.js';
	import type { Place } from './tree.js';
	import type { Row } from './types.js';

	let {
		row,
		columns,
		tracks,
		rights,
		selected,
		stop = false,
		acts = false,
		onselect = undefined,
		place = undefined,
		lead = undefined,
		index = undefined
	}: {
		row: R;
		columns: readonly Column<R>[];
		tracks: string;
		/** Which columns stand to the right. */
		rights: readonly boolean[];
		selected: boolean;
		/** The one row of the list that Tab comes to. */
		stop?: boolean;
		/** Something can be done with it by keys, though it opens nothing. */
		acts?: boolean;
		onselect?: (row: R) => void;
		place?: Place;
		lead?: Snippet;
		/** Which row of the whole table it is, where only some are drawn. */
		index?: number;
	} = $props();

	const kit = getKitContext();
	const opens = $derived(!row.failed && !!(row.href || onselect));
	const over = 'absolute inset-0 cursor-pointer outline-none';
</script>

<div
	role="row"
	aria-rowindex={index}
	data-open={acts && !opens ? true : undefined}
	tabindex={acts && !opens ? (stop ? 0 : -1) : undefined}
	class="vk-line relative grid min-h-(--row) items-stretch pr-2 text-sm tabular-nums outline-ring focus-visible:outline-2
	       focus-visible:-outline-offset-2
	       has-[>[role=cell]>[data-open]:focus-visible]:outline-2 has-[>[role=cell]>[data-open]:focus-visible]:-outline-offset-2
	       has-[>[role=cell]>[data-open]:focus-visible]:outline-ring
	       {selected
		? 'bg-accent text-accent-foreground'
		: opens
			? 'bg-card hover:bg-muted'
			: 'bg-card'}"
	style:grid-template-columns={row.failed ? '1fr' : tracks}
>
	{#if row.failed}
		<div role="cell" class="flex min-h-(--row-double) items-center gap-3 px-(--pad)">
			<FailedRow title={row.title} failed={row.failed} />
		</div>
	{:else}
		{#each columns as column, i (column.id)}
			{#if i === 0}
				<!-- Hands the row’s colour on to the cell that stays, which covers the rest. -->
				<div role="cell" class="contents bg-inherit">
					{#if row.href}
						<a
							href={row.href}
							data-open
							aria-current={selected ? 'true' : undefined}
							tabindex={stop ? 0 : -1}
							class={over}
							aria-label={row.title}
							onclick={() => onselect?.(row)}><span class="sr-only">{row.title}</span></a
						>
					{:else if onselect}
						<button
							type="button"
							data-open
							aria-current={selected ? 'true' : undefined}
							tabindex={stop ? 0 : -1}
							class={over}
							aria-label={row.title}
							onclick={() => onselect(row)}
						></button>
					{/if}
					<!-- Stays while the rest scrolls sideways. A press goes through it, to
					     what opens the row. -->
					<div
						class="sticky left-0 z-2 flex min-w-0 items-center bg-inherit py-1 pr-2 pl-(--pad) font-medium
						       group-data-scrolled/table:shadow-[1px_0_0_var(--border)] {opens
							? 'pointer-events-none'
							: ''}"
					>
						{@render lead?.()}
						<Cell {column} {row} right={rights[0] ?? false} />
						{#if place?.under}
							<span class="ml-2 shrink-0 text-xs font-normal text-muted-foreground"
								>{kit.format.number(place.under)}</span
							>
						{/if}
					</div>
				</div>
			{:else}
				<div
					role="cell"
					class="flex min-w-0 items-center px-2 py-1 {rights[i] ? 'justify-end text-right' : ''}"
				>
					<Cell {column} {row} right={rights[i] ?? false} />
				</div>
			{/if}
		{/each}
	{/if}
</div>
