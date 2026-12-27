<script lang="ts">
	/**
	 * Something to press or take away: a linked record, a person on an order. It
	 * has an outline that shows in both schemes, which sets it apart from a `Tag`.
	 *
	 * It opens (`href` or `onclick`), or it goes (`onremove`), or both; the two
	 * are separate buttons, so neither is hit by accident.
	 */
	import Icon from '../icon/Icon.svelte';
	import { getKitContext } from '../context/index.js';
	import type { Icon as IconSource } from '../theme/types.js';

	let {
		label,
		icon = undefined,
		href = undefined,
		onclick = undefined,
		onremove = undefined,
		disabled = false,
		title = undefined,
		class: klass = ''
	}: {
		label: string;
		icon?: IconSource;
		href?: string;
		onclick?: () => void;
		onremove?: () => void;
		disabled?: boolean;
		title?: string;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const words = $derived(
		`flex h-full min-w-0 items-center gap-1.5 rounded-sm pl-2.5 ${onremove ? 'pr-1.5' : 'pr-2.5'}`
	);
	const press =
		'vk-chip hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';
</script>

{#snippet body()}
	{#if icon}<Icon {icon} class="text-muted-foreground" />{/if}
	<span class="truncate">{label}</span>
{/snippet}

<span
	class="inline-flex h-(--chip) max-w-full min-w-0 items-center rounded-sm border border-outline bg-card
	       text-sm text-foreground {disabled ? 'opacity-50' : ''} {klass}"
>
	{#if href && !disabled}
		<a {href} {title} class="{words} {press}">{@render body()}</a>
	{:else if onclick}
		<button type="button" {title} {disabled} class="{words} {press}" {onclick}
			>{@render body()}</button
		>
	{:else}
		<span {title} class={words}>{@render body()}</span>
	{/if}
	{#if onremove}
		<button
			type="button"
			{disabled}
			class="vk-chip mr-0.5 grid size-[calc(var(--chip)-6px)] shrink-0 place-items-center rounded-sm
			       text-muted-foreground hover:bg-muted hover:text-foreground
			       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
			aria-label={kit.labels.removeOne({ name: label })}
			data-tip={kit.labels.removeOne({ name: label })}
			onclick={onremove}
		>
			<Icon icon="close" size={14} />
		</button>
	{/if}
</span>
