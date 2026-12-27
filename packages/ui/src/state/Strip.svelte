<script lang="ts">
	/**
	 * One line across the top of the app, for what is true on every page: this is
	 * the test system, there is an update, there is no connection. It goes into
	 * `Shell.Content`'s `banner`, above what scrolls.
	 */
	import type { Snippet } from 'svelte';
	import ActionButton from '../actions/ActionButton.svelte';
	import Button from '../actions/Button.svelte';
	import type { Action } from '../actions/types.js';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import type { Icon as IconSource } from '../theme/types.js';
	import { noticeIcon, noticeLook, type NoticeTone } from './notice.js';

	let {
		tone = 'info',
		icon = undefined,
		action = undefined,
		onclose = undefined,
		class: klass = '',
		children
	}: {
		tone?: NoticeTone;
		icon?: IconSource;
		action?: Action;
		/** Leave it out for what must not be put away, like the test system. */
		onclose?: () => void;
		class?: string;
		children: Snippet;
	} = $props();

	const kit = getKitContext();
	const look = $derived(noticeLook[tone]);
</script>

<div
	role="status"
	class="flex min-h-(--row) shrink-0 items-center gap-2 border-b border-border px-(--pad) py-1 text-sm
	       text-foreground {look.ground} {klass}"
>
	<Icon icon={icon ?? noticeIcon[tone]} weight="fill" class={look.mark} />
	<div class="min-w-0 flex-1 wrap-break-word">{@render children()}</div>
	{#if action}
		<ActionButton {action} />
	{/if}
	{#if onclose}
		<Button variant="ghost" size="icon" title={kit.labels.dismiss()} onclick={onclose}
			><Icon icon="close" /></Button
		>
	{/if}
</div>
