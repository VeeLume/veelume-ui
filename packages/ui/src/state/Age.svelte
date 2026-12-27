<script lang="ts">
	/**
	 * How old the data is, once that matters, with Refresh beside it. Below the
	 * limit it shows nothing: an age that is always there is one nobody reads.
	 *
	 * The page sets the limit, since only it knows what old means: an hour for
	 * prices, a day for a list of suppliers.
	 */
	import { getKitContext } from '../context/index.js';
	import Spinner from '../actions/Spinner.svelte';
	import { createWaiting } from './waiting.svelte.js';

	let {
		at,
		limit,
		onrefresh = undefined,
		busy = false,
		class: klass = ''
	}: {
		/** When the data was last known to be right (`view.updatedAt`). */
		at: number | undefined;
		/** In ms. */
		limit: number;
		onrefresh?: () => void;
		/** It is being fetched again, whether somebody asked or not. */
		busy?: boolean;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const refreshing = createWaiting(() => busy);

	let now = $state(Date.now());
	$effect(() => {
		if (at === undefined) return;
		now = Date.now();
		const timer = setInterval(() => (now = Date.now()), 30_000);
		return () => clearInterval(timer);
	});
	const old = $derived(at !== undefined && now - at >= limit);
</script>

{#if refreshing.shown}
	<span class="flex items-center gap-1.5 text-xs text-muted-foreground {klass}" role="status">
		<Spinner />{kit.labels.refreshing()}
	</span>
{:else if old && at !== undefined}
	<span class="flex items-center gap-2 text-xs text-warning {klass}">
		<span>{kit.labels.updatedAt({ when: kit.format.age(at) })}</span>
		{#if onrefresh}
			<button
				type="button"
				class="-my-1 rounded-sm py-1 font-medium text-primary underline-offset-2 hover:underline
				       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
				onclick={onrefresh}>{kit.labels.refresh()}</button
			>
		{/if}
	</span>
{/if}
