<script lang="ts">
	/** Takes a row or a card to move it: dragged, or with the arrow keys. Internal. */
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import type { RowHandle } from './types.js';

	let {
		name,
		held = false,
		hint = undefined,
		...rest
	}: { name: string; held?: boolean; hint?: string; tabindex?: number } & RowHandle = $props();

	const kit = getKitContext();
</script>

<!-- A finger on it drags the row and not the page. -->
<button
	type="button"
	class="vk-control grid size-(--control) touch-none place-items-center rounded-md
	       text-muted-foreground select-none hover:bg-muted hover:text-foreground
	       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none
	       {held ? 'cursor-grabbing' : 'cursor-grab'}"
	aria-label={kit.labels.moveOne({ name })}
	data-tip={hint ?? kit.labels.moveHint()}
	{...rest}><Icon icon="drag" /></button
>
