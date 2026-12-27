<script lang="ts">
	/**
	 * Takes a row or a card to move it: dragged, with the arrow keys, or from the menu
	 * it opens when pressed. Internal.
	 */
	import { tick } from 'svelte';
	import PointMenu from '../actions/PointMenu.svelte';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import type { RowHandle } from './types.js';

	let {
		name,
		held = false,
		hint = undefined,
		places,
		onpointerdown,
		...rest
	}: { name: string; held?: boolean; hint?: string; tabindex?: number } & RowHandle = $props();

	const kit = getKitContext();

	/** The way of a hand that means to press and not to drag. */
	const SLACK = 4;
	let from = { x: 0, y: 0 };
	/** Made with the first press: a list has a handle in every row. */
	let hasMenu = $state(false);
	let menu = $state<PointMenu>();

	async function press(e: MouseEvent & { currentTarget: HTMLElement }) {
		// Not the row under it as well.
		e.stopPropagation();
		// 0 is a press by key, which has no place.
		if (e.detail && Math.hypot(e.clientX - from.x, e.clientY - from.y) > SLACK) return;
		const target = e.currentTarget;
		const box = target.getBoundingClientRect();
		hasMenu = true;
		await tick();
		menu?.open(places(), kit.labels.moveOne({ name }), { x: box.left, y: box.bottom, target });
	}
</script>

<!-- A finger on it drags the row and not the page. -->
<button
	type="button"
	class="vk-control grid size-(--control) touch-none place-items-center rounded-md
	       text-muted-foreground select-none hover:bg-muted hover:text-foreground
	       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none
	       {held ? 'cursor-grabbing' : 'cursor-grab'}"
	aria-label={kit.labels.moveOne({ name })}
	aria-haspopup="menu"
	data-tip={hint ?? kit.labels.moveHint()}
	onpointerdown={(e) => {
		from = { x: e.clientX, y: e.clientY };
		onpointerdown(e);
	}}
	onclick={press}
	{...rest}><Icon icon="drag" /></button
>
{#if hasMenu}<PointMenu bind:this={menu} />{/if}
