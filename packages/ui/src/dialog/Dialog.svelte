<script lang="ts" module>
	/** What a dialog is there for. */
	export type DialogAction = {
		/** A verb: "Rename". */
		label: string;
		/** The caller closes: it may fail, and a dialog that is gone cannot say so. */
		onclick: () => void;
		disabled?: boolean;
		/** It is being done, and until then the dialog stays. */
		busy?: boolean;
		destructive?: boolean;
	};
</script>

<script lang="ts">
	/**
	 * The modal base — the other overlay species beside `Popup`. A Popup is
	 * anchored and light-dismiss; a Dialog is centred, the background is
	 * inert, focus is trapped, and leaving requires a decision. Every stibu
	 * picker and its ConfirmDialog hand-rolled this shell (overlay, Escape,
	 * panel focus) and none of them got a focus trap — which is exactly the
	 * ActionMenu argument for bits-ui: the hard part is precisely what it
	 * does (trap, inert, scroll lock, Escape, overlay dismiss, portalling).
	 *
	 * The kit owns the geometry: stibu's settled panel — centred, max-w-md,
	 * max-h-[80vh], column flex so a scrolling body works out of the box.
	 * Centred by margins, not by a transform: a transform would make a `Popup`
	 * inside relative to the dialog, whose edge then cuts its panel off.
	 *
	 * With an `action` the dialog owns its buttons too: Cancel and the verb, one row in
	 * every app, and Enter in a field presses the verb. Without one the content brings
	 * its own (a picker, a wizard), with its own padding.
	 */
	import type { Snippet } from 'svelte';
	import { Dialog as BitsDialog } from 'bits-ui';
	import Button from '../actions/Button.svelte';
	import Spinner from '../actions/Spinner.svelte';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import type { Scroller } from '../scroll/index.js';
	import { backCloses } from '../popup/back.svelte.js';
	import { createTyped } from './typed.js';

	let {
		open = false,
		onclose,
		title = undefined,
		label = undefined,
		action = undefined,
		cancelLabel = undefined,
		problem = undefined,
		scroll = undefined,
		class: klass = '',
		children
	}: {
		open?: boolean;
		/** Called on Escape, on a phone's back, and on a press beside it, which does nothing once
		 *  something was typed. */
		onclose: () => void;
		/** Header line, wired as the accessible name. Omit to render your own. */
		title?: string;
		/** Accessible name when there is no `title`. */
		label?: string;
		action?: DialogAction;
		/** Beside `action`, where leaving is a choice of its own: "Keep mine". */
		cancelLabel?: string;
		/** Why the `action` did not work. */
		problem?: string;
		/** To move the content of a dialog with an `action`: `createScroller()`. */
		scroll?: Scroller;
		/** Another width or height: `max-w-lg`. */
		class?: string;
		children?: Snippet;
	} = $props();

	const kit = getKitContext();
	const typed = createTyped();
	let content = $state<HTMLElement | null>(null);
	const close = () => {
		if (!action?.busy) onclose();
	};
	backCloses(() => open, close);
</script>

<!--
	⚑ The Portal is gated on `open` as well as passed to Root, and the belt is
	load-bearing: on bits-ui 2.18 the content stayed MOUNTED and visible after
	closing (`data-state="closed"`, no animation to wait for), so a dismissed
	dialog sat on screen behind its own inert overlay and the app was stuck.
	Caught on the gallery's own specimen — the kit was verified against 2.16,
	and a minor bump changed the presence behaviour. Unmounting the subtree
	ourselves does not depend on that behaviour at all, which is the point:
	this component's contract is "closed means gone", and it should not be a
	dependency's judgement call. Costs nothing here, since the kit ships no
	dialog exit animation.
-->
<!-- Bound, not passed: passed, it would close by itself though `onclose` said no. -->
<BitsDialog.Root bind:open={() => open, (v) => !v && close()}>
	{#if open}
		<BitsDialog.Portal>
			<BitsDialog.Overlay class="fixed inset-0 z-50 bg-black/50" />
			<BitsDialog.Content
				class="vk-dialog fixed z-50 flex w-[calc(100vw-2rem)]
			       flex-col overflow-hidden rounded-lg border
			       border-border bg-popover text-popover-foreground shadow-lg {klass}"
				aria-label={title ? undefined : label}
				onInteractOutside={typed.outside}
				onOpenAutoFocus={(e) => {
					// Not a way out, where one stands before the content.
					const first = content?.querySelector<HTMLElement>('[data-first]');
					if (!first) return;
					e.preventDefault();
					first.focus();
				}}
				bind:ref={content}
				{@attach typed.watch}
			>
				{#if title}
					<BitsDialog.Title
						class="shrink-0 px-(--pad) pt-(--pad) text-base font-semibold text-balance wrap-break-word"
						>{title}</BitsDialog.Title
					>
				{/if}
				{#if action}
					<form
						class="flex min-h-0 flex-col"
						novalidate
						onsubmit={(e) => {
							e.preventDefault();
							if (!action.disabled && !action.busy) action.onclick();
						}}
					>
						{#if children}
							<div
								class="min-h-0 overflow-y-auto px-(--pad) pt-3 pb-1 text-sm [&>*+*]:mt-(--pad)"
								{@attach scroll?.connect}
							>
								{@render children()}
							</div>
						{/if}
						{#if problem}
							<p class="flex shrink-0 gap-2 px-(--pad) pt-2 text-sm text-destructive" role="alert">
								<Icon icon="failed" weight="fill" class="mt-0.5" />{problem}
							</p>
						{/if}
						<div class="flex shrink-0 flex-wrap justify-end gap-2 p-(--pad)">
							<Button variant="secondary" onclick={close} disabled={action.busy}>
								{cancelLabel ?? kit.labels.cancel()}
							</Button>
							<Button
								type="submit"
								variant={action.destructive ? 'destructive' : 'primary'}
								disabled={action.disabled || action.busy}
							>
								{#if action.busy}<Spinner />{/if}{action.label}
							</Button>
						</div>
					</form>
				{:else}
					{@render children?.()}
				{/if}
			</BitsDialog.Content>
		</BitsDialog.Portal>
	{/if}
</BitsDialog.Root>
