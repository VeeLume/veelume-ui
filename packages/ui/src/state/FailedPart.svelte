<script lang="ts">
	/**
	 * One part of a page has no content. It stands where the content would, under
	 * the part's own title, so the page keeps its layout: the title still says
	 * what this is, and this says why it is missing.
	 *
	 * A `Figure` and a row take the same as `failed`.
	 */
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import Retry from './Retry.svelte';

	let {
		cause = undefined,
		onretry = undefined,
		class: klass = ''
	}: { cause?: string; onretry?: () => void; class?: string } = $props();

	const kit = getKitContext();
</script>

<div role="alert" class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm {klass}">
	<span class="flex min-w-0 items-start gap-1.5 text-muted-foreground">
		<Icon icon="failed" weight="fill" class="mt-0.5 text-destructive" />
		<span class="min-w-0 wrap-break-word">{cause ?? kit.labels.errorTitle()}</span>
	</span>
	{#if onretry}<Retry onclick={onretry} />{/if}
</div>
