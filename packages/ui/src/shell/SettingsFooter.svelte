<script lang="ts">
	/**
	 * Default rail footer for apps WITHOUT an account concept: the settings
	 * entry and nothing else.
	 *
	 * The settled evidence is the position — settings at the bottom of the
	 * rail, below the divider (stibu and Starlume derived it independently).
	 * This is the smallest component that honours it. Apps with a signed-in
	 * user want `AccountFooter` instead; apps with a different idea replace
	 * the footer entirely — it is only a snippet.
	 */
	import { page } from '$app/state';
	import { railRowClass, type NavIcon } from './types.js';
	import { peekShellContext } from './context.svelte.js';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import { ariaKeys, kitKeys } from '../keys/index.js';

	let {
		icon = 'settings',
		showLabels = undefined
	}: {
		/** Replaces the kit's icon. */
		icon?: NavIcon;
		/** Defaults to the shell's decision; standalone usage (gallery, a bare
		 *  `NavRail`) passes it explicitly. */
		showLabels?: boolean;
	} = $props();

	const shell = peekShellContext();
	const kit = getKitContext();

	const labels = $derived(showLabels ?? shell?.showLabels ?? false);
	const pathname = $derived(shell?.activePath ?? page.url.pathname);
	const href = $derived(shell?.settings ?? '/settings');
	const active = $derived(pathname === href || pathname.startsWith(href + '/'));
</script>

<a
	{href}
	aria-keyshortcuts={shell ? ariaKeys(kitKeys.settings) : undefined}
	class="{railRowClass} outline-none focus-visible:ring-2 focus-visible:ring-ring"
	class:w-full={labels}
	class:justify-center={!labels}
	class:bg-accent={active}
	class:text-accent-foreground={active}
	class:text-muted-foreground={!active}
	class:hover:bg-muted={!active}
	style="height: var(--control)"
	aria-current={active ? 'page' : undefined}
	aria-label={!labels ? kit.labels.settings() : undefined}
	data-tip={!labels ? kit.labels.settings() : undefined}
>
	<Icon {icon} size="control" weight={active ? 'fill' : 'regular'} />
	{#if labels}<span class="truncate">{kit.labels.settings()}</span>{/if}
</a>
