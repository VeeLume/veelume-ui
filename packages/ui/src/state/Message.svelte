<script lang="ts">
	/**
	 * The shape all full-size states share: an icon, what is the matter, a
	 * sentence, and what to do. In the middle of whatever it fills.
	 *
	 * Not public: a state has a part of its own, so that an app cannot say
	 * "nothing matches" with a warning sign.
	 */
	import type { Snippet } from 'svelte';
	import ActionButton from '../actions/ActionButton.svelte';
	import type { Action } from '../actions/types.js';
	import Icon from '../icon/Icon.svelte';
	import type { Icon as IconSource } from '../theme/types.js';

	let {
		icon,
		look = 'text-faint',
		solid = false,
		title,
		note = undefined,
		action = undefined,
		primary = false,
		role = undefined,
		class: klass = '',
		children
	}: {
		icon: IconSource;
		look?: string;
		solid?: boolean;
		title: string;
		note?: string;
		action?: Action;
		/** The one step forward, not a way out. */
		primary?: boolean;
		role?: 'alert' | 'status';
		class?: string;
		children?: Snippet;
	} = $props();
</script>

<div
	{role}
	class="flex min-h-0 flex-1 flex-col items-center justify-center gap-1 px-6 py-10 text-center text-sm {klass}"
>
	<Icon {icon} weight={solid ? 'fill' : 'regular'} size={32} class="mb-2 {look}" />
	<p class="font-semibold">{title}</p>
	{#if note}<p class="max-w-prose text-balance text-muted-foreground">{note}</p>{/if}
	{#if action}
		<ActionButton variant={primary ? 'primary' : 'secondary'} class="mt-3" {action} />
	{/if}
	{@render children?.()}
</div>
