<script lang="ts">
	/**
	 * Tabs that switch between views of one page or record: Active and Done, or a
	 * supplier's Overview, Deliveries and Prices.
	 *
	 * `PageHeader` places them itself, so this is for a part of a page that has
	 * views of its own. They work two ways, by what the views carry: with `href`
	 * they are links and the view has an address, without it they are tabs and
	 * `onview` says which was picked.
	 *
	 * For choosing a value there is `Segmented`; the tabs of a working set are
	 * `Surface.TabStrip`.
	 */
	import { page } from '$app/state';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import { currentView, type ViewItem } from './types.js';
	import { scrollToElement } from '../scroll/index.js';

	let {
		views,
		view = undefined,
		onview = undefined,
		label = undefined,
		naturalWidth = $bindable(0),
		class: klass = 'h-(--bar)'
	}: {
		views: readonly ViewItem[];
		/** Which one is showing. Views with links may leave it to the address. */
		view?: string;
		onview?: (value: string) => void;
		/** Accessible name; "Views" unless given. */
		label?: string;
		/** Read back: how wide they are when nothing is cut off. */
		naturalWidth?: number;
		/** The height, which the underline sits at the foot of. */
		class?: string;
	} = $props();

	const kit = getKitContext();
	const current = $derived(currentView(views, view, page.url.pathname));
	const links = $derived(views.some((v) => v.href));
	const name = $derived(label ?? kit.labels.views());

	/** Moving along the tabs shows them, as the pattern has it for tabs whose
	 *  content is at hand. Links are walked with Tab like any others. */
	function onkeydown(e: KeyboardEvent & { currentTarget: HTMLElement }) {
		const tabs = [
			...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)')
		];
		const from = tabs.indexOf(document.activeElement as HTMLButtonElement);
		if (from < 0) return;
		let to: number;
		if (e.key === 'ArrowRight') to = (from + 1) % tabs.length;
		else if (e.key === 'ArrowLeft') to = (from - 1 + tabs.length) % tabs.length;
		else if (e.key === 'Home') to = 0;
		else if (e.key === 'End') to = tabs.length - 1;
		else return;
		e.preventDefault();
		tabs[to].focus();
		tabs[to].click();
	}

	const tabClass = (active: boolean, disabled = false) =>
		'flex h-full shrink-0 items-center gap-1.5 border-b-2 px-2.5 text-sm whitespace-nowrap ' +
		'transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset ' +
		'focus-visible:ring-ring ' +
		(active
			? 'border-primary font-semibold text-foreground'
			: 'border-transparent text-muted-foreground ' +
				(disabled ? 'opacity-50' : 'hover:text-foreground'));

	/** The first time it stands there at once. Not state: nothing is drawn from it. */
	let opened = false;
	/** Brings the open view into sight where the tabs scroll sideways. */
	const follow = (active: boolean) => (node: HTMLElement) => {
		const box = node.closest<HTMLElement>('[data-view-tabs]');
		if (!active || !box) return;
		scrollToElement(node, { align: 'center', move: opened ? 'smooth' : 'jump', within: box });
		opened = true;
	};
</script>

{#snippet body(v: ViewItem)}
	{#if v.icon}<Icon icon={v.icon} weight={v.value === current ? 'fill' : 'regular'} />{/if}
	<!-- As wide as its bold form, so the others stay put when it is picked. -->
	<span class="grid">
		<span class="col-start-1 row-start-1">{v.label}</span>
		<span class="invisible col-start-1 row-start-1 font-semibold" aria-hidden="true">{v.label}</span
		>
	</span>
	{#if v.count != null}
		<span class="text-xs font-normal text-muted-foreground tabular-nums">
			{kit.format.number(v.count)}
		</span>
	{/if}
{/snippet}

<!-- The outer box scrolls and is as wide as it may be, the inner one is as wide
     as the tabs are. -->
<div
	data-view-tabs
	class="relative max-w-full min-w-0 overflow-x-auto overflow-y-hidden [scrollbar-width:none] {klass}"
>
	{#if links}
		<nav aria-label={name} class="flex h-full w-max gap-1" bind:offsetWidth={naturalWidth}>
			{#each views as v (v.value)}
				{@const active = v.value === current}
				{#if v.disabled}
					<span class={tabClass(false, true)} aria-disabled="true" data-tip={v.reason}>
						{@render body(v)}
					</span>
				{:else}
					<a
						href={v.href}
						class={tabClass(active)}
						aria-current={active ? 'page' : undefined}
						onclick={() => onview?.(v.value)}
						{@attach follow(active)}>{@render body(v)}</a
					>
				{/if}
			{/each}
		</nav>
	{:else}
		<div
			role="tablist"
			aria-label={name}
			tabindex="-1"
			{onkeydown}
			class="flex h-full w-max gap-1 outline-none"
			bind:offsetWidth={naturalWidth}
		>
			{#each views as v (v.value)}
				{@const active = v.value === current}
				<button
					type="button"
					role="tab"
					aria-selected={active}
					tabindex={active ? 0 : -1}
					disabled={v.disabled}
					data-tip={v.reason}
					class={tabClass(active, v.disabled)}
					onclick={() => onview?.(v.value)}
					{@attach follow(active)}>{@render body(v)}</button
				>
			{/each}
		</div>
	{/if}
</div>
