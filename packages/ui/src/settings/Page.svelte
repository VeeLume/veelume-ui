<script lang="ts">
	/**
	 * One category page: a `PageHeader` over a column of `Settings.Section`s. The
	 * column is as wide as rows read well; `wide` gives a page that is a table or
	 * an editor the whole width.
	 *
	 * Back leads to the section root and shows only at narrow widths — on
	 * desktop the category list beside the page IS the way back, the rule
	 * `PageHeader` has for every record. On a phone its title switches to
	 * another category.
	 */
	import type { Snippet } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import PageHeader from '../page/PageHeader.svelte';
	import type { Scroller } from '../scroll/index.js';
	import { getSettingsContext } from './context.js';
	import { isOpen } from './types.js';

	let {
		title,
		onback = undefined,
		wide = false,
		scroll = undefined,
		actions = undefined,
		children
	}: {
		title: string;
		/** Defaults to navigating to the section root. */
		onback?: () => void;
		wide?: boolean;
		/** To move it from outside: `createScroller()`. */
		scroll?: Scroller;
		/** Put an `<Actions>` here; the tiers do the rest. */
		actions?: Snippet;
		children: Snippet;
	} = $props();

	const ctx = getSettingsContext();
	const back = $derived(onback ?? (() => goto(ctx.root)));
	const others = $derived(
		ctx.categories.map((c) => ({
			key: c.id,
			label: c.label,
			detail: c.description,
			icon: c.icon,
			href: c.path,
			current: isOpen(page.url, c)
		}))
	);
</script>

<div class="flex h-full flex-col">
	<PageHeader {title} onback={back} {others} {actions} />
	<div class="min-h-0 flex-1 overflow-auto" {@attach scroll?.connect}>
		<!-- As wide as a form is, so that rows and fields end on one line, and in the middle
		     of the room there is. -->
		<div class="mx-auto w-full p-(--pad) {wide ? '' : 'max-w-[calc(35rem+2*var(--pad))]'}">
			{@render children()}
		</div>
	</div>
</div>
