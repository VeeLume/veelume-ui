<script lang="ts">
	/** What stands before a row's title: its handle, and the arrow that opens the rows
	 *  under it. Both keep their room, so all titles begin in one line. Internal. */
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import Handle from '../reorder/Handle.svelte';
	import type { RowHandle } from '../reorder/types.js';
	import type { Place } from './tree.js';

	let {
		name,
		handle = undefined,
		held = false,
		nested = false,
		place = undefined,
		ontoggle
	}: {
		name: string;
		handle?: RowHandle;
		held?: boolean;
		/** Some row of the list holds more rows. */
		nested?: boolean;
		place?: Place;
		ontoggle: () => void;
	} = $props();

	const kit = getKitContext();
</script>

{#if handle}<span class="pointer-events-auto -ml-2 shrink-0"
		><Handle {name} {held} {...handle} tabindex={-1} /></span
	>{/if}
{#if nested}
	<span class="shrink-0" style:width="{(place?.depth ?? 0) * 1.25}rem"></span>
	{#if place?.under}
		<button
			type="button"
			tabindex="-1"
			class="pointer-events-auto grid h-7 w-7 shrink-0 place-items-center rounded-md
			       text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring
			       focus-visible:outline-none disabled:opacity-50"
			aria-expanded={place.open}
			aria-label={kit.labels.rowsUnder({ name })}
			disabled={place.forced}
			onclick={ontoggle}><Icon icon={place.open ? 'expand' : 'open'} /></button
		>
	{:else}
		<span class="w-7 shrink-0"></span>
	{/if}
{/if}
