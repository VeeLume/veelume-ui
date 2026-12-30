<script lang="ts" module>
	/** Closes the section that is open. Never two at once. */
	let shut: (() => void) | undefined;
</script>

<script lang="ts">
	/**
	 * A section with sub pages in a folded sidebar. Its icon leads where its row does
	 * when unfolded, and its sub pages stand beside it instead of under it: by resting
	 * on the icon, by reaching it with the keyboard, or with the tap that opens it.
	 */
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import { backCloses } from '../popup/back.svelte.js';
	import { place } from '../popup/place.js';
	import { look } from '../tooltip/look.js';
	import Amount from './Amount.svelte';
	import type { NavItem } from './types.js';

	let {
		section,
		active,
		current
	}: {
		section: NavItem;
		/** The user is somewhere in this section. */
		active: boolean;
		/** The sub page they are on. */
		current: NavItem | null;
	} = $props();

	const kit = getKitContext();
	const uid = $props.id();

	let icon = $state<HTMLElement | null>(null);
	let card = $state<HTMLElement | null>(null);
	let open = $state(false);
	let placed = $state(false);
	/** What opened it is what closes it: leaving with the pointer or the focus, or a
	 *  tap somewhere else. */
	let by = $state<'rest' | 'key' | 'tap'>('rest');
	/** Safari's click does not say what clicked. */
	let finger = false;
	let timer: ReturnType<typeof setTimeout> | undefined;

	/** Late to come, so passing over it shows nothing, and to go, so the pointer can
	 *  reach the card. */
	function soon(next: boolean) {
		clearTimeout(timer);
		timer = setTimeout(
			() => {
				if (next && !open) by = 'rest';
				open = next;
			},
			next ? 200 : 300
		);
	}
	function show(how: 'key' | 'tap') {
		clearTimeout(timer);
		by = how;
		open = true;
	}
	function hide() {
		clearTimeout(timer);
		open = false;
	}

	const links = () => [...(card?.querySelectorAll<HTMLElement>('a') ?? [])];

	function onkeydown(e: KeyboardEvent) {
		if (e.altKey || e.ctrlKey || e.metaKey) return;
		const all = links();
		const at = all.indexOf(document.activeElement as HTMLElement);
		let to: HTMLElement | null | undefined;
		if (at < 0) {
			if (e.key !== 'ArrowRight' || !all.length) return;
			to = all.find((a) => a.ariaCurrent) ?? all[0];
		} else if (e.key === 'ArrowDown') to = all[(at + 1) % all.length];
		else if (e.key === 'ArrowUp') to = all.at(at - 1);
		else if (e.key === 'Home') to = all[0];
		else if (e.key === 'End') to = all.at(-1);
		else if (e.key === 'ArrowLeft') to = icon;
		else return;
		e.preventDefault();
		by = 'key';
		to?.focus();
	}

	/** Focus went to neither the icon nor the card. */
	const left = (e: FocusEvent) => {
		const to = e.relatedTarget as Node | null;
		if (by === 'key' && !icon?.contains(to) && !card?.contains(to)) hide();
	};

	$effect(() => {
		placed = false;
		if (!open || !icon || !card) return;
		shut?.();
		shut = hide;
		card.showPopover();
		const end = place(icon, card, { side: 'right', gap: 8, onplaced: () => (placed = true) });
		return () => {
			if (shut === hide) shut = undefined;
			end();
		};
	});
	$effect(() => () => clearTimeout(timer));
	// What only came by resting on the icon is no step to go back from.
	backCloses(() => open && by !== 'rest', hide);
</script>

<svelte:window
	onpointerdowncapture={open
		? (e) => {
				const at = e.target as Node;
				if (!icon?.contains(at) && !card?.contains(at)) hide();
			}
		: undefined}
	onkeydowncapture={open
		? (e) => {
				if (e.key !== 'Escape') return;
				e.preventDefault();
				e.stopPropagation();
				if (card?.contains(document.activeElement)) icon?.focus();
				hide();
			}
		: undefined}
/>

<a
	bind:this={icon}
	href={section.path}
	class="relative flex size-(--control) shrink-0 items-center justify-center rounded-sm transition-colors
	       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none {active
		? 'bg-accent text-accent-foreground'
		: 'text-muted-foreground hover:bg-muted hover:text-foreground'}"
	aria-current={active ? (current ? 'true' : 'page') : undefined}
	aria-label={section.label}
	aria-haspopup="menu"
	aria-expanded={open}
	aria-controls={open ? `${uid}-pages` : undefined}
	onpointerenter={(e) => e.pointerType !== 'touch' && soon(true)}
	onpointerleave={(e) => e.pointerType !== 'touch' && soon(false)}
	onpointerdown={(e) => (finger = e.pointerType === 'touch')}
	onfocus={(e) => e.currentTarget.matches(':focus-visible') && show('key')}
	onblur={left}
	onclick={() => finger && show('tap')}
	{onkeydown}
>
	{#if section.icon}
		<Icon icon={section.icon} size="control" weight={active ? 'fill' : 'regular'} />
	{/if}
	<Amount item={section} corner />
</a>

{#if open}
	<div
		bind:this={card}
		id="{uid}-pages"
		popover="manual"
		role="menu"
		tabindex="-1"
		aria-label={section.label}
		class="{look} min-w-48 overflow-y-auto p-1 outline-none {placed ? '' : 'invisible'}"
		onpointerenter={() => clearTimeout(timer)}
		onpointerleave={(e) => e.pointerType !== 'touch' && soon(false)}
		onfocusout={left}
		{onkeydown}
	>
		<p class="px-2 py-1.5 text-xs font-medium text-muted-foreground" aria-hidden="true">
			{section.label}
		</p>
		{#each section.pages ?? [] as p (p.path)}
			{@const count = p.count?.()}
			<a
				role="menuitem"
				tabindex="-1"
				href={p.path}
				aria-current={p === current ? 'page' : undefined}
				onclick={hide}
				class="flex min-h-(--control) items-center gap-4 rounded-sm px-2 outline-none
				       focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset {p === current
					? 'bg-accent font-semibold text-accent-foreground'
					: 'hover:bg-muted focus-visible:bg-muted'}"
			>
				<span class="flex-1">{p.label}</span>
				{#if count != null}
					<span class="text-xs font-normal text-muted-foreground tabular-nums">
						{kit.format.number(count)}
					</span>
				{/if}
			</a>
		{/each}
	</div>
{/if}
