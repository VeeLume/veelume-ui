<script lang="ts" generics="R extends Row">
	/** A row of the list form. Internal. */
	import type { Snippet } from 'svelte';
	import { statusBadgeClass } from '../badge/types.js';
	import { getKitContext } from '../context/index.js';
	import FailedRow from '../state/FailedRow.svelte';
	import { tintOf } from '../theme/tones.js';
	import type { Place } from './tree.js';
	import type { Row } from './types.js';

	let {
		row,
		selected,
		stop = false,
		acts = false,
		onselect = undefined,
		place = undefined,
		lead = undefined,
		children = undefined
	}: {
		row: R;
		selected: boolean;
		/** The one row of the list that Tab comes to. */
		stop?: boolean;
		/** Something can be done with it by keys, though it opens nothing. */
		acts?: boolean;
		onselect?: (row: R) => void;
		place?: Place;
		/** Before the title: a handle, an arrow. */
		lead?: Snippet;
		/** The page's own row, in place of the kit's. */
		children?: Snippet;
	} = $props();

	const kit = getKitContext();
	const opens = $derived(!row.failed && !children && !!(row.href || onselect));
	const LINE = 'flex min-w-0 flex-1 items-center gap-3 py-1.5 pr-(--pad) text-left';
	const line = $derived(
		`${LINE} ${lead ? '' : 'pl-(--pad)'} focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset`
	);
</script>

{#snippet body()}
	<span class="min-w-0 flex-1">
		<span class="flex items-baseline gap-2">
			<span class="truncate font-medium">{row.title}</span>
			{#if place?.under}
				<span class="shrink-0 text-xs text-muted-foreground tabular-nums"
					>{kit.format.number(place.under)}</span
				>
			{/if}
		</span>
		{#if row.subtitle}
			<span class="block truncate text-xs text-muted-foreground">{row.subtitle}</span>
		{/if}
	</span>
	{#if row.badge}
		{@const b =
			typeof row.badge === 'string' ? { label: row.badge, tone: 'neutral' as const } : row.badge}
		{@const look = tintOf(b.tone)}
		<span class="{statusBadgeClass} {look.class}" style={look.style}>{b.label}</span>
	{/if}
	<!-- Last, so that dates and amounts end at one edge down the list. -->
	{#if row.trailing}
		<span class="shrink-0 text-xs text-muted-foreground tabular-nums">{row.trailing}</span>
	{/if}
{/snippet}

<div
	class="flex w-full items-center text-sm {children ? '' : 'min-h-(--row)'} {selected && !children
		? 'bg-accent text-accent-foreground'
		: opens
			? 'transition-colors hover:bg-muted'
			: ''} {lead ? 'pl-(--pad)' : ''}"
>
	{@render lead?.()}
	{#if row.failed}
		<div class="{LINE} min-h-(--row-double) {lead ? '' : 'pl-(--pad)'}">
			<FailedRow title={row.title} failed={row.failed} />
		</div>
	{:else if children}
		<div class="min-w-0 flex-1">{@render children()}</div>
	{:else if row.href}
		<a
			href={row.href}
			data-open
			aria-current={selected ? 'true' : undefined}
			tabindex={stop ? 0 : -1}
			class="{line} min-h-(--row)"
			onclick={() => onselect?.(row)}>{@render body()}</a
		>
	{:else if onselect}
		<button
			type="button"
			data-open
			aria-current={selected ? 'true' : undefined}
			tabindex={stop ? 0 : -1}
			class="{line} min-h-(--row)"
			onclick={() => onselect(row)}>{@render body()}</button
		>
	{:else}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class={line} data-open={acts || undefined} tabindex={acts ? (stop ? 0 : -1) : undefined}>
			{@render body()}
		</div>
	{/if}
</div>
