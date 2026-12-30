<script lang="ts">
	/**
	 * The title bar of an app that draws its own, for `Shell.Root`'s `bar`: where the user
	 * is, the search over everything, what the app wants in reach everywhere, and the
	 * window's buttons. The sidebar then leaves its name, its search and its fold button to
	 * it, and a page needs no title of its own.
	 *
	 * The kit draws the bar and the app moves the window (`controls`), since how that is
	 * asked is the transport's. Every free spot of it drags: `app-region` is the browser
	 * engine's own word for that, so a double click, the system's menu and snapping to an
	 * edge are Windows' work. An app that runs in a browser as well leaves the bar out
	 * there, and the sidebar has everything again.
	 */
	import type { Snippet } from 'svelte';
	import Icon from '../icon/Icon.svelte';
	import { getKitContext } from '../context/index.js';
	import { ariaKeys, kitKeys } from '../keys/index.js';
	import Keys from '../keys/Keys.svelte';
	import { getShellContext } from './context.svelte.js';
	import type { WindowControls } from './types.js';

	let {
		name,
		place = undefined,
		controls = undefined,
		mark = undefined,
		children = undefined
	}: {
		/** The app's name, where no place is known. */
		name: string;
		/** Where the user is on a page the sidebar does not name. */
		place?: string;
		/** Without them the system draws the window's buttons. */
		controls?: WindowControls;
		/** The app's icon, 20 px. */
		mark?: Snippet;
		/** Before the window's buttons: a bell above all. */
		children?: Snippet;
	} = $props();

	const kit = getKitContext();
	const shell = getShellContext();

	const crumbs = $derived.by(() => {
		const { section, page } = shell.current;
		if (!section) return [place ?? name];
		return page ? [section.label, page.label] : [section.label];
	});
	const foldLabel = $derived(
		shell.showLabels ? kit.labels.foldSidebar() : kit.labels.unfoldSidebar()
	);

	const iconButton =
		'flex size-8 shrink-0 items-center justify-center rounded-sm text-muted-foreground ' +
		'transition-colors outline-none hover:bg-muted hover:text-foreground ' +
		'focus-visible:ring-2 focus-visible:ring-ring';
	const caption = 'grid w-[46px] shrink-0 place-items-center text-foreground outline-none';

	/** The focus stays where it is, as with the system's own buttons. */
	const keepFocus = (e: Event) => e.preventDefault();
</script>

{#snippet glyph(d: string)}
	<svg
		width="10"
		height="10"
		viewBox="0 0 10 10"
		fill="none"
		stroke="currentColor"
		aria-hidden="true"
	>
		<path {d} />
	</svg>
{/snippet}

<header
	data-region
	class="vk-window-bar @container relative shrink-0 bg-sunk text-sm select-none"
	aria-label={kit.labels.windowBar()}
>
	<div
		class="grid h-(--window-bar) grid-cols-[minmax(0,1fr)_auto_minmax(max-content,1fr)]
		       items-center gap-3"
	>
		<!-- Its first icon stands over the sidebar's. -->
		<div
			class="flex min-w-0 items-center gap-2 {!shell.canFold
				? 'pl-[22px]'
				: shell.showLabels
					? 'pl-3.5'
					: 'pl-4'}"
		>
			{#if shell.canFold}
				<button
					type="button"
					class={iconButton}
					aria-label={foldLabel}
					data-tip={foldLabel}
					aria-expanded={shell.showLabels}
					onclick={() => shell.toggleLabels()}
				>
					<Icon icon="sidebar" size="control" weight={shell.showLabels ? 'fill' : 'regular'} />
				</button>
			{/if}
			{@render mark?.()}
			{#each crumbs as crumb, i (i)}
				{#if i > 0}<span class="text-muted-foreground" aria-hidden="true">/</span>{/if}
				<span
					class="truncate {i === crumbs.length - 1
						? 'font-semibold'
						: 'shrink-[4] text-muted-foreground'}">{crumb}</span
				>
			{/each}
		</div>

		{#if shell.search}
			<!-- Lower and shorter than a page's own search, which stands right under it. -->
			<button
				type="button"
				class="flex h-7 w-8 items-center justify-center gap-2 rounded-md px-2
				       text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2
				       focus-visible:ring-ring @3xl:w-72 @3xl:border @3xl:border-border"
				aria-label={kit.labels.searchAll()}
				aria-keyshortcuts={ariaKeys(kitKeys.searchAll)}
				data-tip={kit.labels.searchAll()}
				onclick={shell.search}
			>
				<Icon icon="search" size="text" />
				<span class="hidden flex-1 truncate text-left @3xl:block">{kit.labels.search()}</span>
				<span class="hidden @3xl:block" aria-hidden="true">
					<Keys keys={kitKeys.searchAll.keys} />
				</span>
			</button>
		{:else}
			<span></span>
		{/if}

		<div class="flex items-center justify-end gap-1 self-stretch {controls ? '' : 'pr-2'}">
			{@render children?.()}
			{#if controls}
				<!-- No stops for the Tab key: Alt+Space opens the system's own menu for them.
				     The press ends here: a dialog takes one outside of it as "close me", and
				     minimizing the window is not that. Above an open popup's catcher too. -->
				<div
					class="relative z-50 flex self-stretch pl-1"
					role="group"
					aria-label={kit.labels.windowButtons()}
					onpointerdown={(e) => e.stopPropagation()}
				>
					<button
						type="button"
						tabindex="-1"
						class="{caption} hover:bg-muted"
						aria-label={kit.labels.minimizeWindow()}
						onmousedown={keepFocus}
						onclick={() => controls.minimize()}
					>
						{@render glyph('M0 5.5h10')}
					</button>
					<button
						type="button"
						tabindex="-1"
						class="{caption} hover:bg-muted {controls.maximizeLit ? 'bg-muted' : ''}"
						aria-label={controls.maximized
							? kit.labels.restoreWindow()
							: kit.labels.maximizeWindow()}
						onmousedown={keepFocus}
						onclick={() => controls.toggleMaximize()}
						{@attach controls.maximizeButton}
					>
						{@render glyph(
							controls.maximized ? 'M.5 2.5h7v7h-7zM2.5 2.5v-2h7v7h-2' : 'M.5.5h9v9h-9z'
						)}
					</button>
					<button
						type="button"
						tabindex="-1"
						class="{caption} hover:bg-destructive hover:text-destructive-foreground"
						aria-label={kit.labels.closeWindow()}
						onmousedown={keepFocus}
						onclick={() => controls.close()}
					>
						{@render glyph('M.5.5l9 9M9.5.5l-9 9')}
					</button>
				</div>
			{/if}
		</div>
	</div>
</header>
