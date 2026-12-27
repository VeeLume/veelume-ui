<script lang="ts">
	/**
	 * Every tooltip there is. An element says what its own should be:
	 *
	 *   <button aria-label="Hide list" data-tip="Hide list">
	 *
	 * and with `aria-keyshortcuts` its keys stand beside it. It comes by resting on
	 * the element or by reaching it with the keyboard, never by touch, and is left
	 * out where the element shows the same words already in full.
	 *
	 * Mounted once by `setKitContext`. It stands in the top layer, so over a dialog.
	 * Internal.
	 */
	import type { KitContext } from '../context/index.js';
	import { isMac } from '../keys/index.js';
	import { writeKeys } from '../keys/types.js';
	import { place } from '../popup/place.js';
	import { look } from './look.js';

	let { kit }: { kit: () => KitContext } = $props();

	const REST = 500;
	/** One tooltip after another needs no second wait. */
	const FOLLOWS = 300;

	let shown = $state.raw<{ on: HTMLElement; text: string; keys: string } | null>(null);
	let box = $state<HTMLElement | null>(null);
	let placed = $state(false);

	let over: HTMLElement | null = null;
	let timer: ReturnType<typeof setTimeout> | undefined;
	let left = 0;

	/** The words are there to read, not cut off and not only for a screen reader. */
	function isReadable(el: HTMLElement, text: string) {
		if (el.innerText.trim() !== text) return false;
		return ![el, ...el.querySelectorAll<HTMLElement>('*')].some(
			(part) => part.scrollWidth > part.clientWidth + 1 && part.clientWidth > 0
		);
	}

	function show(on: HTMLElement) {
		if (!on.isConnected) return;
		const keys = on.getAttribute('aria-keyshortcuts') ?? '';
		const tip = on.dataset.tip ?? '';
		const text = isReadable(on, tip) ? '' : tip;
		if (!text && !keys) return;
		placed = false;
		shown = { on, text, keys: keys.replace(/Control|Meta/, 'Ctrl') };
		if (text && on.getAttribute('aria-label') !== text)
			on.setAttribute('aria-describedby', 'vk-tip');
	}

	function wait(on: HTMLElement) {
		if (on === over) return;
		hide();
		over = on;
		timer = setTimeout(() => show(on), performance.now() - left < FOLLOWS ? 0 : REST);
	}

	function hide() {
		clearTimeout(timer);
		over = null;
		if (!shown) return;
		if (shown.on.getAttribute('aria-describedby') === 'vk-tip')
			shown.on.removeAttribute('aria-describedby');
		shown = null;
		left = performance.now();
	}

	const tipOf = (target: EventTarget | null) =>
		target instanceof Element
			? target.closest<HTMLElement>('[data-tip], [aria-keyshortcuts]')
			: null;

	$effect(() => {
		if (!shown || !box) return;
		const { on } = shown;
		box.showPopover();
		return place(on, box, {
			align: 'center',
			onplaced: () => {
				// What it was about is gone from the page.
				if (!on.checkVisibility()) hide();
				else placed = true;
			}
		});
	});
</script>

<svelte:window
	onpointerover={(e) => {
		if (e.pointerType === 'touch') return;
		const on = tipOf(e.target);
		if (on) wait(on);
		else hide();
	}}
	onfocusin={(e) => {
		const on = tipOf(e.target);
		if (on && on === e.target && on.matches(':focus-visible') && !on.matches('input')) wait(on);
	}}
	onfocusout={hide}
	onpointerdowncapture={() => {
		const pressed = over;
		hide();
		// What was pressed has done its work. It stays quiet until left.
		over = pressed;
	}}
	onkeydowncapture={hide}
	onscrollcapture={hide}
	onblur={hide}
/>
<svelte:document onpointerleave={hide} />

{#if shown}
	<div
		bind:this={box}
		id="vk-tip"
		role="tooltip"
		popover="manual"
		class="{look} pointer-events-none max-w-72 px-2.5 py-1.5 {placed ? '' : 'invisible'}"
	>
		{shown.text}
		{#if shown.keys}
			<span class="whitespace-nowrap text-muted-foreground {shown.text ? 'ml-1.5' : ''}"
				>{writeKeys(shown.keys, kit().labels, isMac()).join('+')}</span
			>
		{/if}
	</div>
{/if}
