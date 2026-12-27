<script lang="ts" generics="R extends Row">
	/**
	 * A few rows inside a card or a pane, from edge to edge. The first ones are
	 * shown, and "Show all" opens the rest in place or leads to their page.
	 *
	 * On a dashboard it shows as many as its card has room for, and `limit` is not
	 * asked. Opened in place, it scrolls there.
	 *
	 * It has no search, no filters and no cursor: a set that needs those is a
	 * `Surface.List` on a page of its own.
	 */
	import type { Snippet } from 'svelte';
	import { statusBadgeClass } from '../badge/types.js';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import FailedRow from '../state/FailedRow.svelte';
	import type { Row } from '../surface/types.js';
	import { tintOf } from '../theme/tones.js';
	import { fills } from './fill.js';
	import { cut, fitting } from './types.js';
	import { sizeOf } from '../theme/size.js';

	let {
		rows,
		limit = 5,
		total = undefined,
		allHref = undefined,
		empty = undefined,
		onselect = undefined,
		class: klass = '',
		row
	}: {
		/** As in a list: a title, an optional second line, a value, a badge. */
		rows: readonly R[];
		limit?: number;
		/** How many there are, when `rows` holds only the first of them. */
		total?: number;
		/** The page that has all of them. Without it they open in place. */
		allHref?: string;
		/** What it says with no rows: "Nothing is late". */
		empty?: string;
		/** Without it, a row with no `href` is only read. */
		onselect?: (row: R) => void;
		class?: string;
		/** Replaces what a row shows. */
		row?: Snippet<[R]>;
	} = $props();

	const kit = getKitContext();
	const full = fills() === 'place';
	let open = $state(false);

	const all = $derived(total ?? rows.length);
	let room = $state(0);
	let list = $state<HTMLElement | null>(null);
	/** A row, and the line under them all. Known once they are drawn. */
	let high = $state.raw({ row: 0, last: 0 });
	$effect(() => {
		if (!full || !list || !room || !rows.length) return;
		// As high as they are by themselves, and not stretched to fill the card.
		list.style.flex = 'none';
		const row = Math.max(...[...list.children].map((li) => li.getBoundingClientRect().height));
		list.style.flex = '';
		high = { row, last: sizeOf(list, '--row') || row };
	});
	const few = $derived(
		full ? rows.slice(0, fitting(room, high.row, high.last, rows.length, all)) : cut(rows, limit)
	);
	const shown = $derived(open ? rows : few);
	const cuts = $derived(few.length < rows.length);
	const tall = $derived(!!row || rows.some((r) => r.subtitle || r.failed));

	const press =
		'hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset';
	const line = $derived(
		`flex w-full items-center gap-(--gap) px-(--pad) py-1 text-left text-sm ${tall ? 'min-h-(--row-double)' : 'min-h-(--row)'}`
	);
	const last = `${full ? 'shrink-0 ' : ''}flex min-h-(--row) w-full items-center gap-1.5 border-t border-border px-(--pad) text-sm text-muted-foreground hover:text-foreground ${press}`;
</script>

{#snippet body(r: R)}
	{#if row}
		{@render row(r)}
	{:else}
		<span class="min-w-0 flex-1">
			<span class="block truncate">{r.title}</span>
			{#if r.subtitle}
				<span class="block truncate text-xs text-muted-foreground">{r.subtitle}</span>
			{/if}
		</span>
		{#if r.badge}
			{@const b =
				typeof r.badge === 'string' ? { label: r.badge, tone: 'neutral' as const } : r.badge}
			{@const look = tintOf(b.tone)}
			<span class="{statusBadgeClass} {look.class}" style={look.style}>{b.label}</span>
		{/if}
		<!-- Last, so that dates and amounts end at one edge down the list. -->
		{#if r.trailing}<span class="shrink-0 tabular-nums">{r.trailing}</span>{/if}
	{/if}
{/snippet}

{#if rows.length}
	<div
		class="{full
			? 'flex min-h-(--row) flex-1 flex-col overflow-x-hidden overflow-y-auto [contain:size]'
			: ''} {klass}"
		bind:clientHeight={room}
	>
		<ul
			bind:this={list}
			class="divide-y divide-border {full && shown.length < all ? 'flex flex-1 flex-col' : ''}"
		>
			{#each shown as r (r.key)}
				<li class={full ? 'grid flex-1 grid-cols-[minmax(0,1fr)]' : undefined}>
					{#if r.failed}
						<div class={line}><FailedRow title={r.title} failed={r.failed} /></div>
					{:else if r.href}
						<a href={r.href} class="{line} {press}" onclick={() => onselect?.(r)}
							>{@render body(r)}</a
						>
					{:else if onselect}
						<button type="button" class="{line} {press}" onclick={() => onselect(r)}
							>{@render body(r)}</button
						>
					{:else}
						<div class={line}>{@render body(r)}</div>
					{/if}
				</li>
			{/each}
		</ul>
		{#if allHref && shown.length < all}
			<a href={allHref} class={last}
				><span>{kit.labels.showAll({ count: kit.format.number(all) })}</span></a
			>
		{:else if !allHref && cuts}
			<button type="button" class={last} aria-expanded={open} onclick={() => (open = !open)}>
				<span
					>{open
						? kit.labels.showLess()
						: kit.labels.showAll({ count: kit.format.number(all) })}</span
				>
				<Icon icon={open ? 'collapse' : 'expand'} />
			</button>
		{/if}
	</div>
{:else}
	<p class="px-(--pad) py-(--gap) text-sm text-muted-foreground {klass}">
		{empty ?? kit.labels.noneYet()}
	</p>
{/if}
