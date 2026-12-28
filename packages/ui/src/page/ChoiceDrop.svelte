<script lang="ts">
	/**
	 * A title that switches to something else: the list drops down from the very
	 * place that was tapped. A list opens where the hand is, so what is tapped at
	 * the top never answers at the bottom of the screen; the bottom sheet belongs
	 * to the bottom bar.
	 *
	 * The focus goes to the panel, not to its search field: that would bring up
	 * the keyboard over the list.
	 */
	import type { Snippet } from 'svelte';
	import { Popover } from 'bits-ui';
	import { backCloses } from '../popup/back.svelte.js';
	import { edges } from '../popup/edges.js';
	import Choices from './Choices.svelte';
	import type { Choice } from './types.js';

	let {
		label,
		choices,
		triggerClass,
		children
	}: {
		/** What the list holds, for a screen reader. */
		label: string;
		choices: readonly Choice[];
		triggerClass: string;
		children: Snippet;
	} = $props();

	let open = $state(false);
	backCloses(
		() => open,
		() => (open = false)
	);
	let panel = $state<HTMLElement | null>(null);
</script>

<Popover.Root bind:open>
	<Popover.Trigger class={triggerClass}>{@render children()}</Popover.Trigger>
	{#if open}
		<Popover.Portal>
			<!-- Takes the tap that closes the list, or it would open what is behind. -->
			<Popover.Overlay class="vk-fade fixed inset-0 z-50 bg-black/25" />
			<Popover.Content
				bind:ref={panel}
				align="start"
				sideOffset={4}
				collisionPadding={edges()}
				preventScroll
				aria-label={label}
				onOpenAutoFocus={(e) => {
					e.preventDefault();
					panel?.focus();
				}}
				class="z-50 flex max-h-[min(var(--bits-popover-content-available-height),70svh)]
				       w-[min(24rem,calc(100vw-1rem))] flex-col overflow-hidden rounded-md border
				       border-border bg-popover pt-2 text-popover-foreground shadow-lg outline-none"
			>
				<Choices {choices} onclose={() => (open = false)} />
			</Popover.Content>
		</Popover.Portal>
	{/if}
</Popover.Root>
