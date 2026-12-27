<script lang="ts" generics="R extends Row">
	/** A line that says what several rows come to, each figure under its column: a
	 *  group's heading, or the foot of the table. Internal. */
	import { getKitContext } from '../context/index.js';
	import { totalOf, write, type Column } from '../table/types.js';
	import type { Snippet } from 'svelte';
	import type { Row } from './types.js';

	let {
		label,
		count = undefined,
		level = 0,
		foot = false,
		rows,
		columns,
		tracks,
		rights,
		fold = undefined
	}: {
		label: string;
		count?: number;
		level?: number;
		foot?: boolean;
		rows: readonly R[];
		columns: readonly Column<R>[];
		tracks: string;
		rights: readonly boolean[];
		/** Around the label of a group that opens and closes. */
		fold?: Snippet<[Snippet]>;
	} = $props();

	const kit = getKitContext();
	const quiet = $derived(level > 0);
</script>

{#snippet name()}
	<span class="flex min-w-0 items-center gap-2">
		<span class="truncate">{label}</span>
		{#if count !== undefined}
			<span class="shrink-0 text-xs font-normal text-muted-foreground"
				>{kit.format.number(count)}</span
			>
		{/if}
	</span>
{/snippet}

<div
	role="row"
	class="relative grid min-h-(--row) items-stretch border-border bg-card pr-2 text-sm tabular-nums
	       {foot ? 'border-t' : 'vk-line pt-2'} {quiet ? 'text-muted-foreground' : ''}"
	style:grid-template-columns={tracks}
>
	{#each columns as c, i (c.id)}
		{#if i === 0}
			<div
				role={foot ? 'cell' : 'rowheader'}
				class="sticky left-0 z-2 flex min-w-0 items-center gap-2 bg-inherit pr-2 font-semibold
				       group-data-scrolled/table:shadow-[1px_0_0_var(--border)]"
				style:padding-left="calc(var(--pad) + {level * 0.75}rem)"
			>
				{#if fold}{@render fold(name)}{:else}{@render name()}{/if}
			</div>
		{:else}
			{@const total = c.total ? write(c, totalOf(c, rows), kit.format, kit.labels) : undefined}
			<div
				role="cell"
				class="flex min-w-0 items-center px-2 {rights[i] ? 'justify-end text-right' : ''}"
			>
				{#if total && !total.missing}
					<span class="truncate {foot ? 'font-semibold' : 'text-muted-foreground'}"
						>{total.text}</span
					>
				{/if}
			</div>
		{/if}
	{/each}
</div>
