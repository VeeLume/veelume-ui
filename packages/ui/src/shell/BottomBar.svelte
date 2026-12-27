<script lang="ts">
	/**
	 * The bottom bar as a shell part: `BottomNav` driven by the frame.
	 *
	 * Mounting it is the declaration — registration in the shell context is
	 * what tells the rail to yield the narrow widths. It renders only when the
	 * width calls for it, so composing it is unconditional.
	 *
	 * By default the start item sits dead centre, and what does not fit is
	 * behind a More slot at the outer right. More opens a sheet right above the
	 * bar, not a page: it is a step on the way, not a place to be.
	 *
	 * ⚑ An open record takes the bar over where it has the screen to itself: its
	 * `PageHeader` hands its views here, and Back brings the sections back. The
	 * bar then has another meaning, which is the accepted price of having the
	 * views under the thumb. A record with one view leaves the sections alone.
	 *
	 * `hero` and `slots` tune the default; an explicit `items` array replaces it
	 * (hand-picked slots, a slot for several destinations via `NavItem.owns`).
	 */
	import { onDestroy } from 'svelte';
	import BarSlots from './BarSlots.svelte';
	import BottomNav from './BottomNav.svelte';
	import ChoiceSheet from '../page/ChoiceSheet.svelte';
	import { splitViews, type ViewItem } from '../page/types.js';
	import { splitBottomNav, type NavIcon, type NavItem } from './types.js';
	import { getShellContext } from './context.svelte.js';
	import { getKitContext } from '../context/index.js';

	let {
		items = undefined,
		hero = undefined,
		slots: limit = 5,
		more = [],
		moreIcon = 'more',
		class: klass = ''
	}: {
		/** Explicit slots, in order — replaces the split entirely. */
		items?: NavItem[];
		/** Path of the centred item. Defaults to the first nav item; `false`
		 *  keeps declaration order. */
		hero?: string | false;
		/** Bar width in items. Five is stibu's thumb rule. */
		slots?: number;
		/** What has no other place at this width, since the rail's foot and head
		 *  are gone: settings, notifications. Listed behind More after the sections
		 *  that did not fit, and their badges show on the More slot. */
		more?: NavItem[];
		/** Replaces the kit's icon. */
		moreIcon?: NavIcon;
		class?: string;
	} = $props();

	const shell = getShellContext();
	const kit = getKitContext();
	onDestroy(shell.registerBottomBar());

	const flatItems = $derived(shell.groups.flatMap((g) => g.items));
	const sections = $derived(
		items
			? { bar: items, more }
			: splitBottomNav(flatItems, {
					hero,
					slots: limit,
					extra: more,
					collects: !!shell.search
				})
	);

	const record = $derived(shell.barViews);
	const split = $derived(splitViews(record?.views ?? [], limit));
	let open = $state(false);

	const slotOf = (v: ViewItem) => ({
		key: v.value,
		label: v.label,
		icon: v.icon,
		disabled: v.disabled,
		href: v.href,
		active: v.value === record?.view,
		onclick: () => record?.pick(v.value)
	});
	const slots = $derived([
		...split.bar.map(slotOf),
		...(split.more.length
			? [
					{
						key: ' more',
						label: kit.labels.more(),
						icon: moreIcon,
						active: split.more.some((v) => v.value === record?.view),
						onclick: () => (open = true)
					}
				]
			: [])
	]);
	const further = $derived(
		split.more.map((v) => ({
			key: v.value,
			label: v.label,
			icon: v.icon,
			count: v.count,
			disabled: v.disabled,
			detail: v.disabled ? v.reason : undefined,
			current: v.value === record?.view,
			href: v.href,
			onpick: () => record?.pick(v.value)
		}))
	);
</script>

{#if shell.showBottom && record}
	<BarSlots {slots} label={kit.labels.views()} class={klass} />
	<ChoiceSheet {open} title={kit.labels.views()} choices={further} onclose={() => (open = false)} />
{:else if shell.showBottom}
	<BottomNav
		items={sections.bar}
		more={sections.more}
		{moreIcon}
		onsearch={shell.search ?? undefined}
		activePath={shell.activePath}
		class={klass}
	/>
{/if}
