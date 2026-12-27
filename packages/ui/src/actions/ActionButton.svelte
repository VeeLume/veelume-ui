<script lang="ts">
	/**
	 * One action as a button, for the parts that show a single one: a card, a notice,
	 * a state. It goes through the action's guard, like one in a menu. Internal.
	 */
	import Icon from '../icon/Icon.svelte';
	import Button, { type ButtonVariant } from './Button.svelte';
	import Guarded from './Guarded.svelte';
	import Spinner from './Spinner.svelte';
	import type { Action } from './types.js';

	let {
		action,
		variant = 'secondary',
		class: klass = ''
	}: { action: Action; variant?: ButtonVariant; class?: string } = $props();

	let guarded = $state<Guarded>();
</script>

<Button
	{variant}
	class={klass}
	href={action.href}
	onclick={() => (action.href ? void action.onclick?.() : guarded?.run(action))}
	disabled={action.disabled || action.busy}
	shortcut={action.shortcut}
	title={action.title}
>
	{#if action.busy}<Spinner />{:else if action.icon}<Icon icon={action.icon} />{/if}
	{action.label}
</Button>
<Guarded bind:this={guarded} />
