<script lang="ts">
	/**
	 * The settings section's frame — stibu's three-state responsive layout,
	 * which is the must-not-drift part of the scaffold:
	 *
	 *   desktop           category list + content, side by side
	 *   narrow, at root   the category list fills the screen
	 *   narrow, deeper    the category page fills the screen (back in its header)
	 *
	 * Goes in the settings route's `+layout.svelte`; `children` is the routed
	 * page. The root `+page.svelte` renders `<Settings.Placeholder>` — it shows
	 * only on desktop, because at narrow widths the root state IS the list.
	 *
	 * The page of the keyboard shortcuts is the kit's own and added here, at
	 * `<root>?shortcuts`, so an app needs no route for it. A phone has no use for it
	 * and does not show it.
	 *
	 * The `list` snippet replaces the built-in pane for apps with a different
	 * idea; everything not replaced keeps updating with the kit.
	 */
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { breakpoints } from '../theme/breakpoints.svelte.js';
	import { setSettingsContext } from './context.js';
	import { getKitContext } from '../context/index.js';
	import { isOpen, shortcutsPath, type SettingsCategory } from './types.js';
	import List from './List.svelte';
	import Shortcuts from './Shortcuts.svelte';

	let {
		categories,
		root = '/settings',
		list = undefined,
		children
	}: {
		/** In display order. Visibility policy is the app's — filter before passing. */
		categories: SettingsCategory[];
		/** The section's root route — where back leads and where "at root" is. */
		root?: string;
		/** Replaces the built-in category list. */
		list?: Snippet;
		children: Snippet;
	} = $props();

	const kit = getKitContext();
	const keyboard = $derived<SettingsCategory>({
		id: 'shortcuts',
		label: kit.labels.shortcuts(),
		description: kit.labels.shortcutsHint(),
		icon: 'keyboard',
		path: shortcutsPath(root)
	});
	const shortcuts = $derived(isOpen(page.url, keyboard));

	setSettingsContext({
		get categories() {
			return breakpoints.isCompact ? categories : [...categories, keyboard];
		},
		get root() {
			return root;
		}
	});

	const atRoot = $derived(page.url.pathname === root && !shortcuts);
</script>

{#snippet content()}
	{#if shortcuts}<Shortcuts />{:else}{@render children()}{/if}
{/snippet}

{#if breakpoints.isSplit}
	<div class="flex h-full">
		<div class="w-80 shrink-0 border-r border-border lg:w-96">
			{#if list}{@render list()}{:else}<List />{/if}
		</div>
		<div class="min-w-0 flex-1 overflow-auto">
			{@render content()}
		</div>
	</div>
{:else if atRoot}
	{#if list}{@render list()}{:else}<List />{/if}
{:else}
	<div class="h-full overflow-auto">
		{@render content()}
	</div>
{/if}
