<script lang="ts">
	/**
	 * Something the reader should know about what is on this page: a save that
	 * failed, a price that is about to change. It stands above what it is about
	 * and stays until that is no longer so.
	 *
	 * For the whole app there is `Strip`, and for the answer to an action a toast.
	 */
	import type { Snippet } from 'svelte';
	import ActionButton from '../actions/ActionButton.svelte';
	import type { Action } from '../actions/types.js';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import { noticeIcon, noticeLook, type NoticeTone } from './notice.js';

	let {
		tone = 'info',
		title = undefined,
		actions = [],
		onclose = undefined,
		class: klass = '',
		children
	}: {
		tone?: NoticeTone;
		/** Leave it out for one sentence. */
		title?: string;
		/** One or two ways to deal with it. */
		actions?: readonly Action[];
		/** Only for one the reader may put away for good. */
		onclose?: () => void;
		class?: string;
		children?: Snippet;
	} = $props();

	const kit = getKitContext();
	const look = $derived(noticeLook[tone]);
</script>

<div
	role={tone === 'destructive' ? 'alert' : 'status'}
	class="flex min-w-0 items-start gap-2 rounded-md px-3 py-2.5 text-sm text-foreground {look.ground} {klass}"
>
	<Icon icon={noticeIcon[tone]} weight="fill" class="mt-0.5 {look.mark}" />
	<div class="min-w-0 flex-1 wrap-break-word">
		{#if title}<p class="font-semibold">{title}</p>{/if}
		{@render children?.()}
		{#if actions.length}
			<div class="mt-2 flex flex-wrap gap-2">
				{#each actions as a (a.label)}
					<ActionButton action={a} />
				{/each}
			</div>
		{/if}
	</div>
	{#if onclose}
		<button
			type="button"
			class="vk-control -my-0.5 grid size-6 shrink-0 place-items-center rounded-sm text-muted-foreground
			       hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
			aria-label={kit.labels.dismiss()}
			onclick={onclose}><Icon icon="close" /></button
		>
	{/if}
</div>
