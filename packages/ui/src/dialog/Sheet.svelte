<script lang="ts">
	/**
	 * A panel at the edge of the page, in one of two jobs:
	 *
	 * `bottom`: under the thumb of a phone, for choosing where to go or what to see.
	 * As high as what is in it, and opened from something at the bottom: a list opens
	 * where the hand is. What is tapped at the top drops its list down from there.
	 * With `actions` it holds a few fields, in the frame of the one at the side.
	 *
	 * `side`: for making something without leaving the list behind it. As high as the
	 * window, with its actions at the top like a record's. On a phone it comes from
	 * the bottom and takes nearly the whole screen. Reading a record is no job for it,
	 * that is the pane beside the list.
	 *
	 * A question that needs an answer is a `Dialog`.
	 */
	import type { Snippet } from 'svelte';
	import { Dialog as BitsDialog } from 'bits-ui';
	import Bar from '../actions/Bar.svelte';
	import Button from '../actions/Button.svelte';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import type { Scroller } from '../scroll/index.js';
	import { backCloses } from '../popup/back.svelte.js';
	import { createTyped } from './typed.js';

	let {
		open = false,
		onclose,
		title,
		at = 'bottom',
		actions = undefined,
		scroll = undefined,
		class: klass = '',
		children
	}: {
		open?: boolean;
		/** Called on Escape, on a phone's back, and on a press beside it, which does nothing once
		 *  something was typed. With a form in it, ask through its `LeaveGuard`. */
		onclose: () => void;
		title: string;
		at?: 'bottom' | 'side';
		/** Put an `<Actions>` here. The panel then has a bar like a record. */
		actions?: Snippet;
		/** To move what is in one at the side: `createScroller()`. */
		scroll?: Scroller;
		class?: string;
		children: Snippet;
	} = $props();

	const kit = getKitContext();
	const typed = createTyped();
	const side = $derived(at === 'side');
	const framed = $derived(side || !!actions);
	let panel = $state<HTMLElement | null>(null);
	backCloses(
		() => open,
		() => onclose()
	);

	/** With a keyboard on the desk the first field is ready to type in. A phone's
	 *  own would come up and cover the panel, so there the panel has the focus. */
	function start(e: Event) {
		e.preventDefault();
		const field =
			framed && matchMedia('(pointer: fine)').matches
				? panel?.querySelector<HTMLElement>(
						'input:not(:disabled), textarea:not(:disabled), select:not(:disabled)'
					)
				: null;
		(field ?? panel)?.focus();
	}
</script>

<!-- Gated on `open` for the reason `Dialog` gives: closed means gone. -->
<!-- Bound, not passed: passed, it would close by itself though `onclose` said no. -->
<BitsDialog.Root bind:open={() => open, (v) => !v && onclose()}>
	{#if open}
		<BitsDialog.Portal>
			<BitsDialog.Overlay class="vk-fade fixed inset-0 z-50 bg-black/50" />
			<BitsDialog.Content
				bind:ref={panel}
				onOpenAutoFocus={start}
				onInteractOutside={typed.outside}
				{@attach typed.watch}
				class="vk-sheet fixed z-50 flex flex-col overflow-hidden border-border bg-popover
				       text-popover-foreground shadow-lg outline-none {side
					? 'vk-sheet-side max-sm:inset-x-0 max-sm:bottom-0 max-sm:h-[min(92svh,100svh-var(--safe-top)-0.5rem)] max-sm:rounded-t-lg max-sm:border-t sm:inset-y-0 sm:pt-(--safe-top) sm:right-0 sm:w-[min(30rem,90vw)] sm:border-l'
					: 'inset-x-0 bottom-0 mx-auto max-h-[min(80svh,100svh-var(--safe-top)-0.5rem)] max-w-xl rounded-t-lg border-t'} {klass}"
				style="padding-bottom: var(--safe-bottom)"
			>
				{#if framed}
					<Bar>
						<Button
							variant="ghost"
							size="icon"
							class="-ml-2"
							title={kit.labels.close()}
							onclick={onclose}><Icon icon="close" size="control" /></Button
						>
						<BitsDialog.Title class="min-w-0 flex-1 truncate text-base font-semibold">
							{title}
						</BitsDialog.Title>
						{@render actions?.()}
					</Bar>
					<div class="min-h-0 flex-1 overflow-y-auto p-(--pad)" {@attach scroll?.connect}>
						{@render children()}
					</div>
				{:else}
					<BitsDialog.Title
						class="shrink-0 px-(--pad) pt-4 pb-2 text-base font-semibold wrap-break-word"
					>
						{title}
					</BitsDialog.Title>
					{@render children()}
				{/if}
			</BitsDialog.Content>
		</BitsDialog.Portal>
	{/if}
</BitsDialog.Root>
