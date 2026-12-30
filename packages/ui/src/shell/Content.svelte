<script lang="ts">
	/**
	 * The content column: safe-area insets, optional banner, the scroll
	 * container, and the bottom slot.
	 *
	 * Positions are named snippets because the column's internal order is fixed
	 * geometry (the same call `Surface.Split` makes): the inset must sit above
	 * everything so sticky headers can never slide under the system bar, and a
	 * banner must sit outside the scroll container or it scrolls away.
	 *
	 * `bottom` is where `Shell.BottomBar` goes. Omitting it IS rail-only —
	 * there is no strategy flag to keep consistent with what is rendered.
	 */
	import type { Snippet } from 'svelte';
	import type { Scroller } from '../scroll/index.js';
	import { getShellContext } from './context.svelte.js';

	let {
		banner = undefined,
		bottom = undefined,
		scroll = undefined,
		children
	}: {
		/** Above the scroll container, below the status bar — an update prompt, an offline notice. */
		banner?: Snippet;
		/** Below the scroll container — a `Shell.BottomBar`, or the app's own. */
		bottom?: Snippet;
		/** To move it from outside: `createScroller()`. */
		scroll?: Scroller;
		children: Snippet;
	} = $props();

	const shell = getShellContext();
</script>

<!-- Under a window bar the bar and the rail are one ground, and the content lies on it. -->
<div
	class="flex min-w-0 flex-1 flex-col overflow-hidden {shell.hasWindowBar
		? `border-t border-border bg-background ${shell.showRail ? 'rounded-tl-lg border-l' : ''}`
		: ''}"
>
	<!-- Status bar / notch inset (0 on desktop). Non-scrolling, so sticky
	     headers below it can never slide under the system bar. -->
	<div class="shrink-0 bg-background" style="height: var(--safe-top)"></div>

	{#if banner}{@render banner()}{/if}

	<main class="min-h-0 flex-1 overflow-auto" {@attach scroll?.connect}>
		{@render children()}
	</main>

	{#if bottom}{@render bottom()}{/if}

	<!-- The bottom bar covers the lower inset itself. Beside a rail nothing does, and a
	     tablet has its taskbar there. -->
	{#if !shell.showBottom}
		<div class="shrink-0 bg-background" style="height: var(--safe-bottom)"></div>
	{/if}
</div>
