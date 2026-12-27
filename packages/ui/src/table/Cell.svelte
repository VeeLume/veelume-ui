<script lang="ts" generics="R">
	/** One value of a row, as its column says. Internal. */
	import { statusBadgeClass } from '../badge/types.js';
	import { getKitContext } from '../context/index.js';
	import { tintOf } from '../theme/tones.js';
	import type { StatusTone } from '../theme/types.js';
	import EditCell from './EditCell.svelte';
	import NoValue from './NoValue.svelte';
	import { cellOf, type Column } from './types.js';

	let { column, row, right }: { column: Column<R>; row: R; right: boolean } = $props();

	const kit = getKitContext();
	const shown = $derived(cellOf(column, row, kit.format, kit.labels));
	const badge = $derived(column.badge?.(row));
	const bar = $derived(column.bar?.(row));
	const tone = $derived(column.tone?.(row));
	const href = $derived(column.href?.(row));
	const detail = $derived(column.detail?.(row));

	const TONE: Record<StatusTone, string> = {
		primary: 'text-primary',
		neutral: 'text-muted-foreground',
		success: 'text-success',
		warning: 'text-warning',
		destructive: 'text-destructive',
		info: 'text-info'
	};
</script>

{#if column.cell}
	<div class="relative z-1 min-w-0">{@render column.cell(row)}</div>
{:else if column.edit}
	<EditCell {column} {row} {right} />
{:else if badge}
	{@const look = tintOf(badge.tone)}
	<span class="{statusBadgeClass} {look.class}" style={look.style}>{badge.label}</span>
{:else}
	{#if bar !== undefined}
		<!-- At the start of its column whatever the figure’s length, so bars compare. -->
		<span
			aria-hidden="true"
			data-track
			class="mr-auto h-1 w-14 shrink-0 overflow-hidden rounded-full bg-secondary {TONE[
				tone ?? 'primary'
			]}"
			><span
				class="block h-full rounded-full bg-current"
				style:width="{Math.max(0, Math.min(1, bar)) * 100}%"
			></span></span
		>
	{/if}
	<span class="min-w-0 {bar === undefined ? '' : 'pl-2'}">
		{#if href && !shown.missing}
			<a
				{href}
				tabindex="-1"
				class="relative z-1 block truncate text-primary underline-offset-2 hover:underline
				       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
				data-tip={shown.text}>{shown.text}</a
			>
		{:else}
			<span
				class="block truncate {shown.missing || column.badge
					? 'text-muted-foreground'
					: tone
						? TONE[tone]
						: ''}"
				data-tip={right || shown.missing ? undefined : shown.text}
				>{#if shown.missing}<NoValue />{:else}{shown.text}{/if}</span
			>
		{/if}
		{#if detail}<span class="block truncate text-xs text-muted-foreground">{detail}</span>{/if}
	</span>
{/if}
