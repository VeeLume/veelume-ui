<script lang="ts">
	/**
	 * It works, but not for this person or not yet: a permission is missing. An
	 * instruction, not an error. It says who can give it, or offers to ask.
	 */
	import type { Action } from '../actions/types.js';
	import Message from './Message.svelte';

	let {
		title,
		note,
		action = undefined,
		class: klass = ''
	}: {
		/** What is needed: "The reports need access to the accounts". */
		title: string;
		/** The way to get it. */
		note: string;
		action?: Action;
		class?: string;
	} = $props();
</script>

<Message icon="locked" look="text-warning" solid {title} {note} {action} primary class={klass} />
