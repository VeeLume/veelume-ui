<script lang="ts">
	/**
	 * The compact-width bottom bar.
	 *
	 * Which items appear is the APP's call, not a truncation this component
	 * performs: what a phone user reaches for is a content judgement, not
	 * something to infer from a nav tree. What did not make it goes in `more`:
	 * the last slot then opens a sheet with it, right above the thumb.
	 */
	import { page } from '$app/state';
	import { getKitContext } from '../context/index.js';
	import ChoiceSheet from '../page/ChoiceSheet.svelte';
	import type { Choice } from '../page/types.js';
	import BarSlots, { type BarSlot } from './BarSlots.svelte';
	import { isLit, type NavIcon, type NavItem } from './types.js';

	let {
		items,
		more = [],
		moreIcon = 'more',
		onsearch = undefined,
		activePath = undefined,
		class: klass = ''
	}: {
		items: NavItem[];
		/** Behind the last slot, called More. It shows the sum of their badges. */
		more?: NavItem[];
		moreIcon?: NavIcon;
		/** First behind More: the field that finds everything. */
		onsearch?: () => void;
		activePath?: string;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const pathname = $derived(activePath ?? page.url.pathname);
	let open = $state(false);

	// Every path the item answers for, not the rail's longest match: the bar shows
	// a hand-picked subset, so "closest ancestor" would light up an entry the user
	// never chose. `owns` extends the claim for a hub slot (Finanzen) that stands
	// for destinations not in the bar.
	const slots = $derived.by(() => {
		const list: BarSlot[] = items.map((item) => ({
			key: item.path,
			label: item.label,
			icon: item.icon,
			href: item.path,
			badge: item.badge?.(),
			active: isLit(pathname, item)
		}));
		if (more.length || onsearch) {
			list.push({
				key: ' more',
				label: kit.labels.more(),
				icon: moreIcon,
				badge: more.reduce((sum, item) => sum + (item.badge?.() ?? 0), 0),
				active: more.some((item) => isLit(pathname, item)),
				onclick: () => (open = true)
			});
		}
		return list;
	});
	const search = $derived<Choice[]>(
		onsearch
			? [{ key: ' search', label: kit.labels.searchAll(), icon: 'search', onpick: onsearch }]
			: []
	);
	const choices = $derived<Choice[]>([
		...search,
		...more.map((item) => ({
			key: item.path,
			label: item.label,
			icon: item.icon,
			badge: item.badge?.(),
			count: item.count?.(),
			href: item.path,
			current: isLit(pathname, item)
		}))
	]);
</script>

<BarSlots {slots} label={kit.labels.sections()} class={klass} />
<ChoiceSheet {open} title={kit.labels.more()} {choices} onclose={() => (open = false)} />
