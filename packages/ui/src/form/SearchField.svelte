<script lang="ts">
	/**
	 * Where something is searched: over a list, in a picker, in a menu. The glass
	 * says what it is, and the X or Escape empties it.
	 */
	import type { Attachment } from 'svelte/attachments';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';

	let {
		value,
		onsearch,
		label = undefined,
		placeholder = undefined,
		class: klass = '',
		element = $bindable(null),
		onkeydown = undefined,
		...rest
	}: {
		value: string;
		/** Every letter. Whoever asks a server waits for a pause itself. */
		onsearch: (query: string) => void;
		/** Accessible name. "Search" when not given. */
		label?: string;
		/** Names what is searched, where that is not plain to see. */
		placeholder?: string;
		class?: string;
		/** The input itself, to put the focus there. */
		element?: HTMLInputElement | null;
		onkeydown?: (e: KeyboardEvent) => void;
	} & Pick<
		HTMLInputAttributes,
		| 'id'
		| 'role'
		| 'aria-keyshortcuts'
		| 'aria-expanded'
		| 'aria-controls'
		| 'aria-activedescendant'
	> & { [attached: symbol]: Attachment<HTMLInputElement> } = $props();

	const kit = getKitContext();

	function key(e: KeyboardEvent) {
		if (e.key === 'Escape' && value) {
			// What is open around it closes with the next one.
			e.preventDefault();
			e.stopPropagation();
			onsearch('');
			return;
		}
		onkeydown?.(e);
	}
</script>

<div class="vk-field vk-control flex h-(--control) min-w-0 items-center {klass}">
	<Icon icon="search" class="pointer-events-none ml-2.5 shrink-0 text-muted-foreground" />
	<input
		{...rest}
		bind:this={element}
		type="search"
		autocomplete="off"
		aria-label={label ?? placeholder ?? kit.labels.search()}
		placeholder={placeholder ?? kit.labels.search()}
		class="h-full w-full min-w-0 flex-1 bg-transparent px-2 text-inherit text-ellipsis outline-none
		       [&::-webkit-search-cancel-button]:hidden"
		{value}
		oninput={(e) => onsearch(e.currentTarget.value)}
		onkeydown={key}
	/>
	{#if value}
		<button
			type="button"
			class="grid h-full w-8 shrink-0 place-items-center rounded-r-md text-muted-foreground
			       hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
			aria-label={kit.labels.clear()}
			data-tip={kit.labels.clear()}
			onclick={() => {
				onsearch('');
				element?.focus();
			}}><Icon icon="close" /></button
		>
	{/if}
</div>
