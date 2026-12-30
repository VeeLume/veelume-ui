<script lang="ts">
	/**
	 * The anchored-panel base — extracted from its two derivations
	 * (`Surface.FilterButton`, `Notify.Center`) once they disagreed about
	 * dismissal: one had an outside-click catcher and no Escape, the other
	 * neither. The base owns the semantics so a consumer cannot get them
	 * half-right:
	 *
	 *   - outside click closes (a transparent catcher, so the click that
	 *     closes does NOT also activate what it landed on). Not with `through`: what
	 *     a field offers while one types is no mode, and pressing Save means Save
	 *   - Escape closes this and nothing around it: not the dialog it stands in,
	 *     not the panel that holds the trigger. A phone's back does the same
	 *   - focus returns to the trigger when it was in the panel and closing
	 *     dropped it on <body>. Never when the trigger itself was left: a field
	 *     that closes its list on leaving would be entered again, and Tab could
	 *     not get past it
	 *
	 * An element inside marked `data-popup-focus` takes the focus once the panel
	 * is placed. Not on mount: until then the panel is invisible, and a browser
	 * ignores focus on what cannot be seen.
	 *
	 * `side` and `align` name the wish, `place.ts` has the rule. A panel taller than
	 * the room on its side is capped to that room and scrolls.
	 *
	 * The anchor is the consumer's wrapper — the panel's parent element, no
	 * anchor prop needed. The panel is positioned `fixed` (floating-ui's
	 * fixed strategy), so a wrapper inside a card that clips its content
	 * (`overflow: hidden` for a rounded art ground) no longer clips the
	 * panel: `Select` in Starlume's cards was the consumer that needed it.
	 * Still in the consumer's DOM, so its stacking and context hold; an
	 * ancestor with a `transform` would become the panel's containing block
	 * again, which is when portalling to <body> earns its teleport concerns.
	 */
	import type { Snippet } from 'svelte';
	import type { Scroller } from '../scroll/index.js';
	import { backCloses } from './back.svelte.js';
	import { place, type Align, type Side } from './place.js';

	let {
		open = false,
		onclose,
		side = 'bottom',
		align = 'start',
		label = undefined,
		scroll = undefined,
		through = false,
		class: klass = '',
		children
	}: {
		open?: boolean;
		onclose: () => void;
		/** Preferred side of the trigger. Flips when it would not fit. */
		side?: Side;
		/** The edge it shares with the trigger. The other one when this has no room. */
		align?: Align;
		/** Accessible name for the panel. */
		label?: string;
		/** To move it from outside: `createScroller()`. */
		scroll?: Scroller;
		/** A press outside closes it and does what it was meant for. For what opens by
		 *  itself while one types. */
		through?: boolean;
		/** Sizing and padding — width is the consumer's call. */
		class?: string;
		children: Snippet;
	} = $props();

	let panel = $state<HTMLElement | null>(null);
	backCloses(
		() => open,
		() => onclose()
	);
	// Hidden (but measurable) until the first computed position lands, so the
	// panel never paints a frame at 0,0 before floating-ui places it.
	let positioned = $state(false);

	$effect(() => {
		if (!open || !panel) {
			positioned = false;
			return;
		}
		const el = panel;
		// The consumer's wrapper — the same implicit anchor the class-string
		// era used, now measured instead of assumed. Its parent, not its
		// offsetParent: a fixed element has none.
		const anchor = el.parentElement;
		if (!anchor) return;

		return place(anchor, el, { side, align, onplaced: () => (positioned = true) });
	});

	let lastFocus: HTMLElement | null = null;
	/** The focus has been in the panel, so closing can strand it. */
	let entered = false;

	$effect(() => {
		if (open) {
			lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
			entered = false;
		} else if (lastFocus) {
			// Restore only when closing stranded focus on <body> (Escape, or the
			// catcher unmounting under the pointer). If focus landed somewhere
			// real, the user put it there.
			const stranded = document.activeElement === document.body || !document.activeElement;
			if (entered && stranded) {
				lastFocus.focus();
			}
			lastFocus = null;
		}
	});

	$effect(() => {
		if (!positioned) return;
		panel?.querySelector<HTMLElement>('[data-popup-focus]')?.focus({ preventScroll: true });
	});

	// Inside the panel its content is asked first: a search field empties itself.
	function inside(e: KeyboardEvent) {
		if (e.key !== 'Escape') return;
		e.preventDefault();
		e.stopPropagation();
		onclose();
	}
	// With the focus still on the trigger, before a dialog around it hears the
	// key. Anywhere else, such as in a dialog opened from here, it is not ours.
	function outside(e: KeyboardEvent) {
		if (e.key !== 'Escape' || !panel) return;
		const at = e.target as Node;
		if (panel.contains(at)) return;
		if (at !== document.body && !panel.parentElement?.contains(at)) return;
		e.preventDefault();
		e.stopImmediatePropagation();
		onclose();
	}
</script>

<svelte:window
	onkeydowncapture={open ? outside : undefined}
	onpointerdowncapture={open && through
		? (e) => {
				if (!panel?.parentElement?.contains(e.target as Node)) onclose();
			}
		: undefined}
/>

{#if open}
	{#if !through}
		<button
			type="button"
			class="fixed inset-0 z-40 cursor-default"
			tabindex="-1"
			aria-hidden="true"
			onclick={onclose}
		></button>
	{/if}

	<div
		bind:this={panel}
		{@attach scroll?.connect}
		role="dialog"
		tabindex="-1"
		aria-label={label}
		onkeydown={inside}
		onfocusin={() => (entered = true)}
		class="fixed top-0 left-0 z-50 overflow-y-auto overscroll-contain rounded-lg border border-border
		       bg-popover text-popover-foreground shadow-lg outline-none {positioned
			? ''
			: 'invisible'} {klass}"
	>
		{@render children()}
	</div>
{/if}
