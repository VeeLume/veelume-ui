<script lang="ts" module>
	/** `sum` closes the lines above it, `heading` opens a block of its own. */
	export type ExplainRow = { label: string; value?: string; as?: 'sum' | 'heading' };
</script>

<script lang="ts">
	/**
	 * A value that can say how it came about: a card with its parts, by resting on
	 * it, by reaching it with the keyboard, or by a tap. The dotted line under it
	 * says that there is something to read.
	 *
	 * For a word or two about a button there is `data-tip`. What somebody has to
	 * read to use the page is no explanation and belongs on the page.
	 */
	import type { Snippet } from 'svelte';
	import { place } from '../popup/place.js';
	import { look } from './look.js';

	let {
		title,
		rows = [],
		note = undefined,
		tabbable = true,
		class: klass = '',
		children
	}: {
		title: string;
		/** What it is made of, line by line. The app writes the figures. */
		rows?: readonly ExplainRow[];
		/** A sentence under them. */
		note?: string;
		/** Off where such values stand between fields filled in one after another. */
		tabbable?: boolean;
		class?: string;
		/** The value. */
		children: Snippet;
	} = $props();

	const uid = $props.id();
	let value = $state<HTMLElement | null>(null);
	let card = $state<HTMLElement | null>(null);
	let open = $state(false);
	let placed = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	/** Late to come, so passing over it shows nothing, and to go, so the pointer can
	 *  reach the card. */
	function soon(next: boolean) {
		clearTimeout(timer);
		timer = setTimeout(() => (open = next), next ? 300 : 150);
	}
	function now(next: boolean) {
		clearTimeout(timer);
		open = next;
	}

	$effect(() => {
		placed = false;
		if (!open || !value || !card) return;
		card.showPopover();
		return place(value, card, { onplaced: () => (placed = true) });
	});
	$effect(() => () => clearTimeout(timer));
</script>

<svelte:window
	onpointerdowncapture={open
		? (e) => {
				const at = e.target as Node;
				if (!value?.contains(at) && !card?.contains(at)) now(false);
			}
		: undefined}
	onkeydowncapture={open
		? (e) => {
				if (e.key !== 'Escape') return;
				e.preventDefault();
				e.stopPropagation();
				now(false);
			}
		: undefined}
/>

<button
	bind:this={value}
	type="button"
	tabindex={tabbable ? undefined : -1}
	aria-describedby={open ? `${uid}-card` : undefined}
	class="relative z-1 cursor-help rounded-sm text-left underline decoration-muted-foreground/60 decoration-dotted
	       underline-offset-4 outline-none hover:decoration-foreground focus-visible:ring-2
	       focus-visible:ring-ring {klass}"
	onpointerenter={(e) => e.pointerType !== 'touch' && soon(true)}
	onpointerleave={(e) => e.pointerType !== 'touch' && soon(false)}
	onfocus={(e) => e.currentTarget.matches(':focus-visible') && now(true)}
	onblur={() => now(false)}
	onclick={() => now(true)}>{@render children()}</button
>

{#if open}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		bind:this={card}
		id="{uid}-card"
		popover="manual"
		class="{look} max-w-[min(22rem,calc(100vw-1rem))] min-w-48 overflow-y-auto p-3 {placed
			? ''
			: 'invisible'}"
		onpointerenter={() => clearTimeout(timer)}
		onpointerleave={(e) => e.pointerType !== 'touch' && soon(false)}
	>
		<p class="font-semibold">{title}</p>
		{#if rows.length}
			<table class="mt-1 w-full tabular-nums">
				<tbody>
					{#each rows as row, i (i)}
						{#if row.as === 'heading'}
							<tr>
								<th
									colspan="2"
									scope="rowgroup"
									class="pb-0.5 text-left font-medium {i ? 'pt-2.5' : ''}">{row.label}</th
								>
							</tr>
						{:else}
							<tr class={row.as === 'sum' ? 'border-t border-border font-semibold' : ''}>
								<th
									scope="row"
									class="py-0.5 pr-6 text-left {row.as === 'sum'
										? 'font-semibold'
										: 'font-normal text-muted-foreground'}">{row.label}</th
								>
								<td class="py-0.5 text-right whitespace-nowrap">{row.value ?? ''}</td>
							</tr>
						{/if}
					{/each}
				</tbody>
			</table>
		{/if}
		{#if note}<p class="mt-1.5 text-xs text-muted-foreground">{note}</p>{/if}
	</div>
{/if}
