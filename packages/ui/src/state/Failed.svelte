<script lang="ts">
	/**
	 * A page, a pane or a list could not be loaded: what failed, why, and Try
	 * again. What the machine said is there for whoever has to look into it, but
	 * folded away.
	 *
	 * When only a part of a page failed, see `FailedPart`. When something is
	 * already on screen it stays there, with a `Notice` above it.
	 */
	import type { KitError } from '../collection/types.js';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import Message from './Message.svelte';
	import { causeOf } from './types.js';

	let {
		title = undefined,
		error = undefined,
		cause = undefined,
		onretry = undefined,
		busy = false,
		class: klass = ''
	}: {
		/** What failed, by name: "The orders could not be loaded". */
		title?: string;
		/** A collection's `view.error`. The kit words the kinds it knows. */
		error?: KitError;
		/** Why, in the app's own words. */
		cause?: string;
		onretry?: () => void;
		/** Trying again right now. */
		busy?: boolean;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const why = $derived(causeOf(error, kit.labels));
	let open = $state(false);
</script>

<Message
	icon={why.icon}
	look="text-destructive"
	solid
	role="alert"
	title={title ?? kit.labels.errorTitle()}
	note={cause ?? why.text}
	action={onretry
		? { label: kit.labels.retry(), icon: 'refresh', onclick: onretry, busy }
		: undefined}
	class={klass}
>
	{#if why.details}
		<button
			type="button"
			class="vk-control mt-2 inline-flex items-center gap-1 rounded-sm px-2 py-1 text-xs text-muted-foreground
			       hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
			aria-expanded={open}
			onclick={() => (open = !open)}
		>
			{open ? kit.labels.hideDetails() : kit.labels.showDetails()}
			<Icon icon={open ? 'collapse' : 'expand'} />
		</button>
		{#if open}
			<pre
				class="max-h-40 max-w-full overflow-auto rounded-md bg-muted px-3 py-2 text-left text-xs
				       wrap-break-word whitespace-pre-wrap select-text">{why.details}</pre>
		{/if}
	{/if}
</Message>
