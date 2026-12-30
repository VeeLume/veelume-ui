<script lang="ts">
	/** What a navigation entry counts: what wants attention, or quietly how much there is.
	 *  At the end of its row, or at the icon's corner where the sidebar is folded. */
	import { getKitContext } from '../context/index.js';
	import Bubble from './Bubble.svelte';
	import type { NavItem } from './types.js';

	let { item, corner = false }: { item: NavItem; corner?: boolean } = $props();

	const kit = getKitContext();
	const badge = $derived(item.badge?.());
	const count = $derived(item.count?.());
</script>

{#if badge}
	<Bubble count={badge} class={corner ? 'absolute -top-1 -right-1' : ''} />
{:else if count != null}
	<span
		class="text-xs font-normal text-muted-foreground tabular-nums {corner
			? 'absolute -top-1 -right-1 rounded-full bg-sunk px-1 leading-4'
			: ''}">{corner && count > 99 ? '99+' : kit.format.number(count)}</span
	>
{/if}
