<script lang="ts">
	/**
	 * The lines of a list that switches to something else: sub pages, further
	 * views, other records. Past a screenful it can be searched, and it renders
	 * only what is in view, since the records of a list can be ten thousand.
	 */
	import { untrack } from 'svelte';
	import { holds } from '../form/options.js';
	import SearchField from '../form/SearchField.svelte';
	import Icon from '../icon/Icon.svelte';
	import Bubble from '../shell/Bubble.svelte';
	import { getKitContext } from '../context/index.js';
	import { createWindow } from '../window/index.svelte.js';
	import type { Choice } from './types.js';

	let { choices, onclose }: { choices: readonly Choice[]; onclose: () => void } = $props();

	const SEARCH_FROM = 12;

	const kit = getKitContext();
	let search = $state('');

	const shown = $derived(
		search.trim() ? choices.filter((c) => holds(`${c.label} ${c.detail ?? ''}`, search)) : choices
	);
	const icons = $derived(choices.some((c) => c.icon));

	const win = createWindow(() => shown.length);

	// Opens where you are, not at the top.
	$effect(() => {
		const index = untrack(() => choices.findIndex((c) => c.current));
		if (index > 0) win.scrollTo(index);
	});

	const rowClass = (c: Choice) =>
		'flex w-full min-h-(--row) items-center gap-3 rounded-sm px-2 py-1.5 text-left text-sm ' +
		'transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ' +
		(c.current ? 'bg-accent font-semibold text-accent-foreground ' : '') +
		(c.disabled ? 'opacity-50' : c.current ? '' : 'hover:bg-muted');
</script>

{#snippet body(c: Choice)}
	{#if c.icon}
		<Icon icon={c.icon} size="control" weight={c.current ? 'fill' : 'regular'} />
	{:else if icons}
		<span class="size-(--icon-control) shrink-0"></span>
	{/if}
	<span class="min-w-0 flex-1">
		<span class="block truncate">{c.label}</span>
		{#if c.detail}
			<span class="block truncate text-xs font-normal text-muted-foreground">{c.detail}</span>
		{/if}
	</span>
	{#if c.badge}
		<Bubble count={c.badge} />
	{:else if c.count != null}
		<span class="shrink-0 text-xs font-normal text-muted-foreground tabular-nums">
			{kit.format.number(c.count)}
		</span>
	{/if}
	<span class="flex w-(--icon-control) shrink-0 justify-end">
		{#if c.current}<Icon icon="done" size="control" />{/if}
	</span>
{/snippet}

{#snippet line(c: Choice)}
	{#if c.href && !c.disabled}
		<a
			href={c.href}
			class={rowClass(c)}
			aria-current={c.current ? 'page' : undefined}
			onclick={() => {
				onclose();
				c.onpick?.();
			}}>{@render body(c)}</a
		>
	{:else}
		<button
			type="button"
			class={rowClass(c)}
			disabled={c.disabled}
			aria-current={c.current ? 'true' : undefined}
			onclick={() => {
				onclose();
				c.onpick?.();
			}}>{@render body(c)}</button
		>
	{/if}
{/snippet}

{#if choices.length > SEARCH_FROM}
	<div class="shrink-0 px-(--pad) pb-2">
		<SearchField value={search} onsearch={(q) => (search = q)} />
	</div>
{/if}

<div class="min-h-0 flex-1 overflow-y-auto px-2 pb-2" {@attach win.container}>
	{#if shown.length === 0}
		<p class="px-2 py-6 text-center text-sm text-muted-foreground">{kit.labels.empty()}</p>
	{:else if win.active}
		<ul class="relative" style:height="{win.height}px">
			{#each shown.slice(win.start, win.end) as c, i (c.key)}
				<li
					data-index={win.start + i}
					{@attach win.item}
					class="absolute inset-x-0 top-0"
					style:transform="translateY({win.tops[i]}px)"
				>
					{@render line(c)}
				</li>
			{/each}
		</ul>
	{:else}
		<ul>
			{#each shown as c, i (c.key)}
				<li data-index={i} {@attach win.item}>{@render line(c)}</li>
			{/each}
		</ul>
	{/if}
</div>
