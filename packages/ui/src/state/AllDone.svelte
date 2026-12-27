<script lang="ts">
	/** Everything here is dealt with. Good news, so it looks like it. */
	import type { Action } from '../actions/types.js';
	import { getKitContext } from '../context/index.js';
	import Message from './Message.svelte';

	let {
		title = undefined,
		note = undefined,
		action = undefined,
		class: klass = ''
	}: {
		/** "Every order is delivered". */
		title?: string;
		/** When there will be more. */
		note?: string;
		/** Where the finished ones are. */
		action?: Action;
		class?: string;
	} = $props();

	const kit = getKitContext();
</script>

<Message
	icon="success"
	look="text-success"
	solid
	title={title ?? kit.labels.allDone()}
	{note}
	{action}
	class={klass}
/>
