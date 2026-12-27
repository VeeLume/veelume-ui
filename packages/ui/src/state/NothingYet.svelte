<script lang="ts">
	/**
	 * There is nothing here, because nobody has made anything yet. It says what
	 * will be here, and offers the action that fills it.
	 */
	import type { Action } from '../actions/types.js';
	import { getKitContext } from '../context/index.js';
	import type { Icon } from '../theme/types.js';
	import Message from './Message.svelte';

	let {
		title = undefined,
		note = undefined,
		icon = 'stock',
		action = undefined,
		class: klass = ''
	}: {
		/** "No orders yet". */
		title?: string;
		/** What it is good for, or where the first one comes from. */
		note?: string;
		/** The icon of the things that will be here. */
		icon?: Icon;
		/** Leave it out where the page's header has the same button. */
		action?: Action;
		class?: string;
	} = $props();

	const kit = getKitContext();
</script>

<Message {icon} title={title ?? kit.labels.nothingYet()} {note} {action} primary class={klass} />
