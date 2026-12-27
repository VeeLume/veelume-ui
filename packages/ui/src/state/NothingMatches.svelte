<script lang="ts">
	/**
	 * There is something, but the search or the filters hide all of it. It names
	 * what hides how much, and takes it away. `Surface.List` shows it by itself.
	 */
	import { getKitContext } from '../context/index.js';
	import Message from './Message.svelte';

	let {
		by = [],
		hidden = undefined,
		onclear = undefined,
		class: klass = ''
	}: {
		/** What narrows: the searched words, the names of the filters. */
		by?: readonly string[];
		/** How many entries that hides. Leave it out when nobody has counted. */
		hidden?: number;
		onclear?: () => void;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const note = $derived(
		by.length && hidden
			? kit.labels.hiddenBy({
					count: hidden,
					shown: kit.format.number(hidden),
					by: kit.format.list(by)
				})
			: undefined
	);
</script>

<Message
	icon="search"
	title={kit.labels.empty()}
	{note}
	action={onclear ? { label: kit.labels.clearFilters(), onclick: onclear } : undefined}
	class={klass}
/>
