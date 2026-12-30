<script lang="ts">
	/**
	 * One number that matters, large, with what it counts above it and what to
	 * make of it below.
	 *
	 * It has no frame of its own. Several share one strip (`Figures`); a card
	 * around each would be a page of boxes with a number in every one.
	 */
	import type { Snippet } from 'svelte';
	import { getKitContext } from '../context/index.js';
	import FailedPart from '../state/FailedPart.svelte';
	import type { Failure } from '../state/types.js';
	import type { StatusTone } from '../theme/types.js';

	let {
		label,
		value,
		missing = undefined,
		note = undefined,
		tone = 'neutral',
		failed = undefined,
		href = undefined,
		class: klass = '',
		children
	}: {
		label: string;
		/** Written by its kind, `kit.format.money(v)`. `null` when there is none. */
		value: string | null;
		/** Why there is none, when "Not set" is not the reason. */
		missing?: string;
		/** What to make of it, in words: "€2,140 more than in November". */
		note?: string;
		/** Whether that is good news. The words have to say it as well. */
		tone?: StatusTone;
		/** It could not be loaded, or not again: with a `value` that one stays, and
		 *  the cause stands below it instead of the note. */
		failed?: Failure;
		/** Where the number comes from. */
		href?: string;
		class?: string;
		/** A bar under it. */
		children?: Snippet;
	} = $props();

	const kit = getKitContext();
	const noteTone: Record<StatusTone, string> = {
		neutral: 'text-muted-foreground',
		primary: 'text-primary',
		success: 'text-success',
		warning: 'text-warning',
		destructive: 'text-destructive',
		info: 'text-info'
	};
</script>

{#snippet body()}
	<span class="block text-xs text-muted-foreground">{label}</span>
	{#if value === null && failed}
		<FailedPart {...failed} class="min-h-8" />
	{:else if value === null}
		<!-- As high as a figure, so the row's notes stay level. -->
		<span class="flex min-h-8 items-center text-sm text-muted-foreground"
			>{missing ?? kit.labels.notSet()}</span
		>
	{:else}
		<span
			data-short={value.length <= 20 ? '' : undefined}
			class="block min-h-8 leading-8 font-semibold wrap-break-word {value.length > 11
				? 'text-lg'
				: 'text-2xl'}">{value}</span
		>
	{/if}
	{#if failed && value !== null}
		<div data-below><FailedPart {...failed} class="text-xs" /></div>
	{:else if note && !failed}
		<span data-below class="block text-xs {noteTone[tone]}">{note}</span>
	{/if}
	{#if children}<span data-below class="mt-2 block">{@render children()}</span>{/if}
{/snippet}

{#if href && !failed}
	<a
		{href}
		class="-m-2 block min-w-0 rounded-md p-2 hover:bg-muted focus-visible:ring-2
		       focus-visible:ring-ring focus-visible:outline-none {klass}">{@render body()}</a
	>
{:else}
	<div class="min-w-0 {klass}">{@render body()}</div>
{/if}
