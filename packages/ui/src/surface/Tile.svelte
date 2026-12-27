<script lang="ts" generics="R extends Row">
	/** A row as a tile: its picture, and the words of the list form under it. Internal. */
	import type { Snippet } from 'svelte';
	import { statusBadgeClass } from '../badge/types.js';
	import Icon from '../icon/Icon.svelte';
	import FailedRow from '../state/FailedRow.svelte';
	import { tintOf } from '../theme/tones.js';
	import type { Row } from './types.js';

	let {
		row,
		selected,
		pictures,
		stop = false,
		onselect = undefined,
		picture = undefined
	}: {
		row: R;
		selected: boolean;
		/** The one row of the list that Tab comes to. */
		stop?: boolean;
		/** Whether any row has one. Without, the tiles are words only. */
		pictures: boolean;
		onselect?: (row: R) => void;
		/** Draws what stands above the words. */
		picture?: Snippet<[R]>;
	} = $props();

	let broken = $state(false);
	const box = $derived(
		`flex h-full w-full min-w-0 flex-col overflow-hidden rounded-lg border text-left text-sm ${
			selected ? 'border-primary bg-accent text-accent-foreground' : 'border-border bg-card'
		}`
	);
	const press =
		'transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';
</script>

{#snippet body()}
	{#if picture}
		{@render picture(row)}
	{:else if pictures}
		<span class="grid aspect-[4/3] w-full place-items-center overflow-hidden bg-secondary">
			{#if row.image && !broken}
				<img
					src={row.image}
					alt=""
					loading="lazy"
					class="size-full object-cover"
					onerror={() => (broken = true)}
				/>
			{:else}
				<Icon icon="image" size={28} class="text-faint" />
			{/if}
		</span>
	{/if}
	<span class="flex min-w-0 flex-1 flex-col gap-1 p-(--gap)">
		<span class="line-clamp-2 font-medium wrap-break-word">{row.title}</span>
		{#if row.subtitle}
			<span class="truncate text-xs text-muted-foreground">{row.subtitle}</span>
		{/if}
		{#if row.trailing || row.badge}
			<span class="mt-auto flex min-w-0 items-center gap-2 pt-1">
				{#if row.badge}
					{@const b =
						typeof row.badge === 'string'
							? { label: row.badge, tone: 'neutral' as const }
							: row.badge}
					{@const look = tintOf(b.tone)}
					<span class="{statusBadgeClass} {look.class}" style={look.style}>{b.label}</span>
				{/if}
				{#if row.trailing}
					<span class="ml-auto truncate text-xs text-muted-foreground tabular-nums"
						>{row.trailing}</span
					>
				{/if}
			</span>
		{/if}
	</span>
{/snippet}

{#if row.failed}
	<div class="{box} justify-center p-(--gap)">
		<FailedRow title={row.title} failed={row.failed} />
	</div>
{:else if row.href}
	<a
		href={row.href}
		data-open
		aria-current={selected ? 'true' : undefined}
		tabindex={stop ? 0 : -1}
		class="{box} {press}"
		onclick={() => onselect?.(row)}>{@render body()}</a
	>
{:else if onselect}
	<button
		type="button"
		data-open
		aria-current={selected ? 'true' : undefined}
		tabindex={stop ? 0 : -1}
		class="{box} {press}"
		onclick={() => onselect(row)}>{@render body()}</button
	>
{:else}
	<div class={box}>{@render body()}</div>
{/if}
