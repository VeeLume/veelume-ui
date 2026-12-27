<script lang="ts">
	/**
	 * The labelled spinner for a surface that has nothing to show yet —
	 * Hearth's `Loading`, minus its domain (the load-path prediction stays
	 * an app concern; an app with something smarter to say passes `label`
	 * and `detail`).
	 *
	 * It comes late: a wait too short to notice shows nothing. Where the parts
	 * that will be here are known, a `Skeleton` of them is better.
	 *
	 * For a LIST that is loading, `Surface.List`'s own status states are the
	 * answer — this is for the boot screen and pane-sized placeholders that
	 * have no list to speak for them.
	 */
	import Icon from '../icon/Icon.svelte';
	import { getKitContext } from '../context/index.js';
	import { createWaiting } from '../state/waiting.svelte.js';

	let {
		label = undefined,
		detail = undefined,
		class: klass = ''
	}: {
		/** Defaults to the label bag's Loading…. */
		label?: string;
		/** The "this can take longer" line — only when there is something to say. */
		detail?: string;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const waiting = createWaiting(() => true);
</script>

<div
	role="status"
	class="flex flex-col items-center gap-3 p-14 text-center {waiting.shown
		? ''
		: 'invisible'} {klass}"
>
	<Icon icon="loading" size={32} class="animate-spin text-primary" />
	<p class="text-sm">{label ?? kit.labels.loading()}</p>
	{#if detail}
		<p class="text-xs text-muted-foreground">{detail}</p>
	{/if}
</div>
