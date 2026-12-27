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
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { bindShortcut, kitKeys } from '../keys/index.js';
	import { shortcutsPath } from '../settings/types.js';
	import type { NavGroup } from './types.js';
	import { createShellContext, setShellContext } from './context.svelte.js';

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

	setShellContext(
		createShellContext({
			groups: () => groups,
			activePath: () => activePath,
			settings: () => settings,
			route: () => page.url.pathname,
			// svelte-ignore state_referenced_locally
			foldKey
		})
	);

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

<div class="flex overflow-hidden bg-background {klass}">
	{@render children()}
</div>
