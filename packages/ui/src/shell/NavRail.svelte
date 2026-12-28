<script lang="ts">
	/**
	 * The navigation at the side: names beside the icons, or folded to the icons.
	 *
	 * Settled rather than configurable:
	 *   - it folds with the window's width, and the user may fold it themself
	 *   - a section's sub pages are listed under it while the user is in it, and
	 *     stay there while a record is open. Folded, they open in a small menu
	 *   - the account/settings block sits at the BOTTOM, below a divider
	 *
	 * What goes in that block is the app's — an avatar, a cog, both — so it
	 * arrives as a snippet. Hardcoding a `/settings` link here is exactly the
	 * coupling that made connect-neo's surface unportable.
	 */
	import Icon from '../icon/Icon.svelte';
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { getKitContext } from '../context/index.js';
	import { ariaKeys, kitKeys } from '../keys/index.js';
	import Keys from '../keys/Keys.svelte';
	import Bubble from './Bubble.svelte';
	import RailMenu from './RailMenu.svelte';
	import { activeNav, railRowClass, type NavGroup, type NavItem } from './types.js';

	let {
		groups,
		activePath = undefined,
		showLabels = false,
		onfold = undefined,
		onsearch = undefined,
		header,
		footer,
		item,
		class: klass = ''
	}: {
		groups: NavGroup[];
		/** Defaults to the current route; override for tests or nested routers. */
		activePath?: string;
		showLabels?: boolean;
		/** Shows the button that folds and unfolds, and is what it does. */
		onfold?: () => void;
		/** Shows the field that finds everything, and opens it. */
		onsearch?: () => void;
		/**
		 * The brand row — wordmark leading, and for an app with background work,
		 * the bell trailing (the presence axis: stibu is user-reactive and mounts
		 * no bell anywhere; Starlume patches and cooks while hidden, so its bell
		 * is identity-level chrome at the rail's top). Content is the app's —
		 * a brand is exactly what a kit must not hardcode.
		 */
		header?: Snippet<[{ showLabels: boolean }]>;
		/** The bottom block — avatar, settings, whatever the app puts there. */
		footer?: Snippet<[{ showLabels: boolean }]>;
		/** Replaces a section's row, for a flag the kit has no idea of. Its sub
		 *  pages, the grouping and the geometry stay the rail's. */
		item?: Snippet<[{ item: NavItem; active: boolean; showLabels: boolean }]>;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const pathname = $derived(activePath ?? page.url.pathname);
	const current = $derived(
		activeNav(
			pathname,
			groups.flatMap((g) => g.items)
		)
	);
	const foldLabel = $derived(showLabels ? kit.labels.foldSidebar() : kit.labels.unfoldSidebar());
</script>

{#snippet amount(i: NavItem)}
	{@const badge = i.badge?.()}
	{@const count = i.count?.()}
	{#if badge}
		<Bubble count={badge} />
	{:else if count != null}
		<span class="text-xs font-normal text-muted-foreground tabular-nums">
			{kit.format.number(count)}
		</span>
	{/if}
{/snippet}

{#snippet row(i: NavItem)}
	{@const inside = current.section === i}
	<!-- On a sub page the tint is the sub page's; the section is only named. -->
	{@const here = inside && !(showLabels && current.page)}
	{@const badge = i.badge?.()}
	{#if !showLabels && i.pages?.length}
		<RailMenu section={i} active={inside} current={current.page} />
	{:else}
		<a
			href={i.path}
			class="{railRowClass} h-(--control) {showLabels ? 'w-full' : 'relative justify-center'} {here
				? 'bg-accent text-accent-foreground'
				: inside
					? 'text-foreground hover:bg-muted'
					: 'text-muted-foreground hover:bg-muted hover:text-foreground'}"
			aria-current={here ? 'page' : inside ? 'true' : undefined}
			data-tip={!showLabels ? i.label : undefined}
			aria-label={!showLabels ? i.label : undefined}
		>
			{#if i.icon}<Icon icon={i.icon} size="control" weight={inside ? 'fill' : 'regular'} />{/if}
			{#if showLabels}
				<span class="min-w-0 flex-1 truncate">{i.label}</span>
				{@render amount(i)}
			{:else if badge}
				<Bubble count={badge} class="absolute -top-1 -right-1" />
			{/if}
		</a>
	{/if}
{/snippet}

<!-- Its ground reaches the window's edges, its rows stay clear of what the system draws
     there. -->
<nav
	data-region
	class="flex shrink-0 flex-col border-r border-border bg-sunk pt-(--safe-top)
	       pb-[max(0.75rem,var(--safe-bottom))] {showLabels
		? 'w-56 px-3'
		: 'w-16 items-center px-2'} {klass}"
	aria-label={kit.labels.sections()}
>
	{#if header || onfold}
		<!-- As high as a page's bar, so the brand and the page's title are on one
		     line. No divider: whitespace separates it. -->
		<div
			class="mb-1 flex shrink-0 gap-1 {showLabels
				? 'h-(--bar) w-full items-center'
				: 'flex-col items-center pt-[calc((var(--bar)-var(--control))/2)]'}"
		>
			{#if header}
				<div class="{showLabels ? 'min-w-0 flex-1' : ''} flex flex-col items-center">
					{@render header({ showLabels })}
				</div>
			{/if}
			{#if onfold}
				<button
					type="button"
					class="flex size-(--control) shrink-0 items-center justify-center rounded-sm
					       text-muted-foreground transition-colors hover:bg-muted hover:text-foreground
					       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none
					       {showLabels ? 'ml-auto' : ''}"
					aria-label={foldLabel}
					data-tip={foldLabel}
					aria-expanded={showLabels}
					onclick={onfold}
				>
					<Icon icon="sidebar" size="control" weight={showLabels ? 'fill' : 'regular'} />
				</button>
			{/if}
		</div>
	{:else}
		<div class="h-3 shrink-0"></div>
	{/if}

	{#if onsearch}
		<!-- Looks like the field it opens. -->
		<button
			type="button"
			class="mb-2 flex h-(--control) shrink-0 items-center rounded-md text-sm text-muted-foreground outline-none
			       hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring {showLabels
				? 'w-full gap-2 border border-input bg-field px-2'
				: 'w-(--control) justify-center hover:bg-muted'}"
			aria-label={showLabels ? undefined : kit.labels.searchAll()}
			aria-keyshortcuts={ariaKeys(kitKeys.searchAll)}
			data-tip={kit.labels.searchAll()}
			onclick={onsearch}
		>
			<Icon icon="search" size={showLabels ? 'text' : 'control'} />
			{#if showLabels}
				<span class="flex-1 truncate text-left">{kit.labels.search()}</span>
				<span aria-hidden="true"><Keys keys={kitKeys.searchAll.keys} /></span>
			{/if}
		</button>
	{/if}

	<div
		class="flex min-h-0 w-full flex-1 flex-col gap-0.5 overflow-x-hidden overflow-y-auto pt-1 {showLabels
			? ''
			: 'items-center'}"
	>
		{#each groups as group, i (group.label ?? i)}
			{#if group.label && showLabels}
				<div class="px-2 pt-3 pb-1 text-xs font-medium text-muted-foreground">
					{group.label}
				</div>
			{:else if i > 0}
				<!-- Without labels a group heading has nowhere to go, so the grouping
				     survives as a divider rather than vanishing. -->
				<div
					class="my-1 h-px shrink-0 self-center bg-border"
					class:w-full={showLabels}
					class:w-6={!showLabels}
				></div>
			{/if}

			{#each group.items as navItem (navItem.path)}
				{@const inside = current.section === navItem}
				{#if item}
					{@render item({ item: navItem, active: inside, showLabels })}
				{:else}
					{@render row(navItem)}
				{/if}
				{#if showLabels && inside}
					{#each navItem.pages ?? [] as p (p.path)}
						{@const here = current.page === p}
						<!-- Its text starts under the section's: the row's inset, the icon,
						     the gap. -->
						<a
							href={p.path}
							class="{railRowClass} h-[calc(var(--control)-4px)] w-full
							       pl-[calc(var(--icon-control)+16px)] {here
								? 'bg-accent text-accent-foreground'
								: 'font-normal text-muted-foreground hover:bg-muted hover:text-foreground'}"
							aria-current={here ? 'page' : undefined}
						>
							<span class="min-w-0 flex-1 truncate">{p.label}</span>
							{@render amount(p)}
						</a>
					{/each}
				{/if}
			{/each}
		{/each}
	</div>

	{#if footer}
		<div
			class="mt-2 flex flex-col gap-1 border-t border-border pt-2"
			class:w-full={showLabels}
			class:items-center={!showLabels}
		>
			{@render footer({ showLabels })}
		</div>
	{/if}
</nav>
