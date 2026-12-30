<script lang="ts">
	/**
	 * The action cluster — the component that makes the position an invariant.
	 *
	 * Renders ① primary → ② secondary → ③ overflow, left to right, right-aligned.
	 * A screen supplies WHAT its actions are; it does not get to decide where
	 * they sit. That is the entire point: stibu's user could not find the forward
	 * action until every screen put it in the same place.
	 *
	 * On a phone the main action keeps its words, since a lone check mark does not
	 * say what it does. The others shrink to their icons, and where even that leaves
	 * the title of the bar no room they go behind the More button. Then the main
	 * action drops its icon, and after that the title gets shorter.
	 *
	 * The overflow renders only when non-empty, so a More button never opens onto
	 * nothing. While they are on screen the actions answer their shortcuts, and the
	 * palette finds them.
	 */
	import { onMount, type Snippet } from 'svelte';
	import Button from './Button.svelte';
	import ActionMenu from './ActionMenu.svelte';
	import Guarded from './Guarded.svelte';
	import Spinner from './Spinner.svelte';
	import Icon from '../icon/Icon.svelte';
	import { offerActions } from '../palette/offers.js';
	import { breakpoints } from '../theme/breakpoints.svelte.js';
	import { givesWay, mostFor, peekActionRoom, widthOf } from './room.js';
	import type { Action } from './types.js';

	let {
		primary = undefined,
		secondary = [],
		overflow = [],
		leading,
		class: klass = ''
	}: {
		/** At most one. If a screen wants two, one of them is not the forward action. */
		primary?: Action;
		secondary?: readonly Action[];
		overflow?: readonly Action[];
		/** Non-action chrome that belongs in the cluster — a view toggle, a hint. */
		leading?: Snippet;
		class?: string;
	} = $props();

	/** Below it the labels collapse: Tailwind's `sm`. */
	const PHONE = 640;
	/** A lone icon, at its largest. */
	const ICON = $derived(40 * breakpoints.scale);
	const room = peekActionRoom();
	const phone = $derived(breakpoints.width < PHONE);
	const left = $derived(phone ? room?.() : undefined);
	const words = $derived(primary && phone ? (primary.short ?? primary.label) : primary?.label);
	let primaryWidth = $state(0);
	const folded = $derived(
		!!primary &&
			left !== undefined &&
			givesWay(
				left.room,
				primaryWidth,
				// One without an icon keeps its words, at about 8 px a letter.
				secondary.map((a) => (a.icon ? ICON : widthOf(a.label, false, breakpoints.scale))),
				overflow.length ? ICON : 0
			)
	);
	const beside = $derived(folded ? [] : secondary);
	const behind = $derived(folded ? [...secondary, ...overflow] : overflow);
	const menu = $derived(overflow.length || secondary.length ? ICON : 0);
	const most = $derived(left && mostFor(left.most, menu));
	/** Judged by the words, not by what is drawn: that changes with the answer. */
	const plain = $derived(
		!!left &&
			!!primary?.icon &&
			widthOf(words ?? '', true, breakpoints.scale) > mostFor(left.room, menu)
	);

	let guarded = $state<Guarded>();
	let element = $state<HTMLElement | null>(null);

	onMount(() =>
		offerActions({
			actions: () => [...(primary ? [primary] : []), ...secondary, ...overflow],
			run: (a) => guarded?.run(a),
			at: () => element
		})
	);
</script>

{#snippet button(action: Action, variant: 'primary' | 'secondary')}
	<Button
		{variant}
		class={variant === 'primary' ? 'max-w-full' : ''}
		href={action.href}
		onclick={() => (action.href ? void action.onclick?.() : guarded?.run(action))}
		disabled={action.disabled || action.busy}
		title={action.title ?? action.label}
		shortcut={action.shortcut}
	>
		<!-- Busy takes the ICON slot rather than adding a glyph: the button
		     must not change width when its work starts. An action with no
		     icon still gets one, which is the honest trade — a moment of
		     motion beats a dead button with no explanation. -->
		{#if action.busy}
			<Spinner />
		{:else if action.icon && !(variant === 'primary' && plain)}
			<Icon icon={action.icon} />
		{/if}
		<!-- Beside the main action a label collapses on a phone, but only when
		     an icon is there to carry the button, or it would be EMPTY. -->
		<span class={variant === 'primary' ? 'min-w-0 truncate' : action.icon ? 'max-sm:sr-only' : ''}
			>{variant === 'primary' ? words : action.label}</span
		>
	</Button>
{/snippet}

<div bind:this={element} class="flex shrink-0 items-center gap-2 {klass}">
	{#if leading}{@render leading()}{/if}
	{#if primary}
		<div
			class="flex min-w-0"
			style:max-width={most === undefined ? undefined : `${most}px`}
			bind:offsetWidth={primaryWidth}
		>
			{@render button(primary, 'primary')}
		</div>
	{/if}
	{#each beside as action (action.label)}{@render button(action, 'secondary')}{/each}
	{#if behind.length}<ActionMenu actions={behind} />{/if}
</div>
<Guarded bind:this={guarded} />
