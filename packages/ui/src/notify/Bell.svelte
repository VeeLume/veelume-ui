<script lang="ts">
	/**
	 * The unread signal: an icon button with a count bubble. It owns
	 * NOTHING else — what opening it means (the kit's `Notify.Center`, a
	 * route, a drawer) is the app's, which is why the only contract is
	 * `onclick`. Compose it beside a `<Notify.Center>` in a relative wrapper
	 * for the donors' arrangement. While background work runs (the
	 * `activities` store) it carries a busy mark opposite the unread count —
	 * the Center's "Now" section is where that work is named.
	 */
	import Icon from '../icon/Icon.svelte';
	import { getKitContext } from '../context/index.js';
	import { notifications } from './notifications.svelte.js';
	import { activities } from './activities.svelte.js';

	let {
		onclick,
		class: klass = ''
	}: {
		onclick: () => void;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const badge = $derived(
		notifications.unread > 99
			? '99+'
			: notifications.unread > 0
				? String(notifications.unread)
				: null
	);
</script>

<button
	type="button"
	{onclick}
	aria-label={activities.busy ? kit.labels.notificationsBusy() : kit.labels.notifications()}
	class="relative inline-flex size-(--control) shrink-0 items-center justify-center rounded-sm
	       text-muted-foreground transition-colors hover:bg-muted hover:text-foreground
	       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none {klass}"
>
	<Icon icon="notifications" size="control" />
	{#if activities.busy}
		<span
			class="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-primary
			       border-t-transparent motion-safe:animate-spin"
			aria-hidden="true"
		></span>
	{/if}
	{#if badge}
		<span
			class="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center
			       rounded-full bg-destructive px-1 text-xs font-semibold text-destructive-foreground"
		>
			{badge}
		</span>
	{/if}
</button>
