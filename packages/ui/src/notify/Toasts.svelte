<script lang="ts">
	/**
	 * The transient surface: watches the funnel and pops a toast for each
	 * newly-added notification. Non-sticky levels auto-fade; warning/error
	 * stay until dismissed. Dismissing a toast removes it from THIS stack
	 * only — the notification lives on in the center, which is the whole
	 * two-surfaces-one-list contract.
	 *
	 * Offers to undo stand in the same stack. They are over once their toast is
	 * gone, so this component ends them, also when the page closes.
	 *
	 * Nothing fades while the pointer or the keyboard is on the stack; after
	 * that the time starts anew.
	 *
	 * Mount once, in the root layout. `item` replaces a toast's rendering;
	 * the stack, its policy and its timers stay the kit's.
	 */
	import Button from '../actions/Button.svelte';
	import Icon from '../icon/Icon.svelte';
	import { onMount } from 'svelte';
	import type { Snippet } from 'svelte';
	import { getKitContext } from '../context/index.js';
	import {
		notifications,
		isSticky,
		notifIcon,
		notifLevelClass,
		undoOffers,
		type Notification
	} from './notifications.svelte.js';

	let {
		autoDismissMs = 6500,
		item = undefined,
		class: klass = ''
	}: {
		/** How long a non-sticky toast stays. The donors' 6.5s default. */
		autoDismissMs?: number;
		/** Replaces a toast's rendering. Call `dismiss` to close it. */
		item?: Snippet<[{ notification: Notification; dismiss: () => void }]>;
		/** Repositions the stack. The default is the bottom right, on a phone right
		 *  above the bottom bar. */
		class?: string;
	} = $props();

	const kit = getKitContext();

	let active = $state<Notification[]>([]);
	const seen = new Set<string>();
	let ready = false;

	onMount(() => {
		// Anything already in the store predates this surface — it belongs to
		// the center and the badge, not to a wall of stale toasts.
		for (const n of notifications.items) seen.add(n.id);
		ready = true;
		const end = () => undoOffers.items.forEach((o) => o.close());
		window.addEventListener('pagehide', end);
		return () => {
			window.removeEventListener('pagehide', end);
			end();
		};
	});

	$effect(() => {
		const list = notifications.items;
		if (!ready) return;
		for (const n of list) {
			if (seen.has(n.id)) continue;
			seen.add(n.id);
			if (n.popToast) active = [n, ...active];
		}
	});

	const remove = (id: string) => (active = active.filter((n) => n.id !== id));

	// ── time ────────────────────────────────────────────────────────────────
	let pointed = $state(false);
	let focused = $state(false);
	const held = $derived(pointed || focused);

	/** On a toast that goes by itself: closes it, unless the stack is held. */
	const fades = (close: () => void) => () => {
		if (held) return;
		const timer = setTimeout(close, autoDismissMs);
		return () => clearTimeout(timer);
	};

	// The stack can go from under the pointer, which then never leaves it.
	const count = $derived(active.length + undoOffers.items.length);
	$effect(() => {
		if (count === 0) pointed = focused = false;
	});

	/** Where the keyboard came from. A toast that is answered is gone, and the focus
	 *  with it, so it goes back there. */
	let from: HTMLElement | null = null;
	$effect(() => {
		void count;
		if (from?.isConnected && document.activeElement === document.body) {
			from.focus({ preventScroll: true });
			from = null;
		}
	});

	const frame =
		'flex gap-2 rounded-lg border border-border bg-popover p-3 text-sm text-popover-foreground shadow-lg';
</script>

{#snippet close(onclick: () => void)}
	<button
		type="button"
		class="vk-control grid size-6 shrink-0 place-items-center rounded-sm text-muted-foreground
		       transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring
		       focus-visible:outline-none"
		aria-label={kit.labels.dismiss()}
		{onclick}><Icon icon="close" /></button
	>
{/snippet}

<!-- Always there, also empty: a screen reader only reads what is added to a region it
     already knows. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	data-region={count > 0 ? '' : undefined}
	aria-live="polite"
	class="fixed right-4 bottom-4 z-50 flex w-88 max-w-[calc(100vw-2rem)] flex-col gap-2
		       max-md:bottom-[calc(4.5rem+env(safe-area-inset-bottom))] {klass}"
	onpointerenter={() => (pointed = true)}
	onpointerleave={() => (pointed = false)}
	onfocusin={(e) => {
		focused = true;
		const before = e.relatedTarget as HTMLElement | null;
		if (before && !e.currentTarget.contains(before)) from = before;
	}}
	onfocusout={() => (focused = false)}
>
	{#each undoOffers.items as offer (offer.id)}
		<div class="{frame} items-center" {@attach fades(offer.close)}>
			<Icon icon="success" weight="fill" class="text-success" />
			<p class="min-w-0 flex-1 wrap-break-word">{offer.title}</p>
			<Button variant="secondary" onclick={offer.undo}>{kit.labels.undo()}</Button>
			{@render close(offer.close)}
		</div>
	{/each}
	{#each active as n (n.id)}
		{#if item}
			<div {@attach isSticky(n.level) ? () => {} : fades(() => remove(n.id))}>
				{@render item({ notification: n, dismiss: () => remove(n.id) })}
			</div>
		{:else}
			<div
				class="{frame} items-start"
				{@attach isSticky(n.level) ? () => {} : fades(() => remove(n.id))}
			>
				<Icon icon={notifIcon[n.level]} weight="fill" class="mt-1 {notifLevelClass[n.level]}" />
				<div class="min-w-0 flex-1 py-0.5 wrap-break-word">
					<p class="font-semibold">{n.title}</p>
					{#if n.body}<p class="text-xs text-muted-foreground">{n.body}</p>{/if}
					{#if n.action}
						{@const action = n.action}
						<Button
							variant="secondary"
							class="mt-2"
							href={action.href}
							onclick={() => {
								remove(n.id);
								action.onclick?.();
							}}>{action.label}</Button
						>
					{/if}
				</div>
				{@render close(() => remove(n.id))}
			</div>
		{/if}
	{/each}
</div>
