<script lang="ts">
	/**
	 * The frame: a full-height flex row that owns the shell context.
	 *
	 * No visual opinion beyond the frame itself — what sits in the row is the
	 * composition's call. `AppShell` is the default arrangement; an app with a
	 * different frame composes these parts itself (or its own parts reading the
	 * same context) and keeps every piece it did not replace in sync.
	 */
	import { onMount, type Snippet } from 'svelte';
	import { getKitContext } from '../context/index.js';
	import { nameDocument } from '../page/title.js';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { bindShortcut, kitKeys } from '../keys/index.js';
	import { shortcutsPath } from '../settings/types.js';
	import type { NavGroup } from './types.js';
	import { createShellContext, peekShellContext, setShellContext } from './context.svelte.js';

	let {
		groups,
		activePath = undefined,
		settings = '/settings',
		foldKey = 'veelume-ui:sidebar',
		class: klass = 'h-svh',
		children
	}: {
		groups: NavGroup[];
		/** Defaults to the current route; override for tests or nested routers. */
		activePath?: string;
		/** Where the settings are: for the sidebar's foot, the palette and the shortcuts
		 *  that lead there. Null for an app without any. */
		settings?: string | null;
		/** Where the user's folding of the sidebar is kept on this device. */
		foldKey?: string;
		/** The frame's height. The whole window, unless it sits inside a page. */
		class?: string;
		children: Snippet;
	} = $props();

	const kit = getKitContext();
	/** The app's own frame, not one inside a page. */
	const outermost = !peekShellContext();
	const shell = createShellContext({
		groups: () => groups,
		activePath: () => activePath,
		settings: () => settings,
		route: () => page.url.pathname,
		// svelte-ignore state_referenced_locally
		foldKey
	});
	setShellContext(shell);

	// A screen reader picks its voice by the language, and hyphens and quotes follow it.
	$effect(() => {
		if (outermost) document.documentElement.lang = kit.messageLocale;
	});
	const place = $derived(
		(shell.current.page ?? shell.current.section)?.label ??
			(settings && (activePath ?? page.url.pathname).startsWith(settings)
				? kit.labels.settings()
				: undefined)
	);
	$effect(() => (outermost && place ? nameDocument(place, 0) : undefined));

	onMount(() => {
		const open = (path: string | null) => {
			if (path) void goto(path);
		};
		const ends = [
			bindShortcut(kitKeys.settings, () => open(settings)),
			bindShortcut(kitKeys.shortcuts, () => open(settings && shortcutsPath(settings)))
		];
		return () => ends.forEach((end) => end());
	});
</script>

<!-- Sideways, a phone has its camera or its navigation buttons at an end. -->
<div
	class="flex overflow-hidden bg-background pr-[env(safe-area-inset-right,0px)]
	       pl-[env(safe-area-inset-left,0px)] {klass}"
>
	{@render children()}
</div>
