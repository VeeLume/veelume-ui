<script lang="ts">
	/** The inside of a row that could not be loaded. The kit's lists use it for
	 *  a `Row` with `failed`, each in its own row frame. */
	import Icon from '../icon/Icon.svelte';
	import Retry from './Retry.svelte';
	import type { Failure } from './types.js';

	let { title, failed }: { title: string; failed: Failure } = $props();
</script>

<span class="min-w-0 flex-1">
	<span class="block truncate font-medium">{title}</span>
	<span class="flex items-center gap-1.5 text-xs text-muted-foreground">
		<Icon icon="failed" weight="fill" class="text-destructive" />
		<span class="truncate">{failed.cause}</span>
	</span>
</span>
{#if failed.onretry}<Retry onclick={failed.onretry} />{/if}
