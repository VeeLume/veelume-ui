<script lang="ts">
	/**
	 * The list's own header: `[leading] [filters] [search] [action]`.
	 *
	 * ⚑ It lives INSIDE the list pane, and that containment is the design.
	 *
	 * Search and filters belong to the list, not to the page. Putting them in a
	 * page-level bar produced three defects at once, all of which this fixes by
	 * construction rather than by rule:
	 *
	 *   - they sat at the page's left edge while the list they filtered started
	 *     further in, so the control and its target visibly disagreed;
	 *   - they survived into the detail view on a narrow screen — filters for a
	 *     list that was not on screen;
	 *   - the bar needed a title to justify its width, which duplicated the label
	 *     the nav rail was already showing.
	 *
	 * None of those are reachable from here: a child of the list is aligned with
	 * the list, hidden with the list, and has no page to name.
	 *
	 * Lifted from stibu's `ListHeader`, which is the same three slots in the same
	 * order and is the part of that app's layout its user rates highest.
	 *
	 * **Absence is neutral, and it is declared by the descriptor.** No search
	 * function → no search field. No facets and no sorts → no filter button. No
	 * action → no button. Nothing to show → the header does not render at all, and
	 * the list keeps the bar's height. That is what "avoid a bar unless it earns its
	 * space" means mechanically; there is no flag to set.
	 */
	import { onMount, type Snippet } from 'svelte';
	import Bar from '../actions/Bar.svelte';
	import Icon from '../icon/Icon.svelte';
	import Button from '../actions/Button.svelte';
	import FilterButton from './FilterButton.svelte';
	import PanelIcon from './PanelIcon.svelte';
	import SearchField from '../form/SearchField.svelte';
	import ColumnChoice from './ColumnChoice.svelte';
	import FilterField from './FilterField.svelte';
	import SortButton from './SortButton.svelte';
	import { getKitContext } from '../context/index.js';
	import { getSurfaceContext } from './context.js';
	import { isReady, type Action } from '../actions/types.js';
	import Guarded from '../actions/Guarded.svelte';
	import { ariaKeys, kitKeys, pageSearch } from '../keys/index.js';
	import { offerActions } from '../palette/offers.js';

	let {
		action = undefined,
		filters = 'button',
		leading,
		panel,
		class: klass = ''
	}: {
		/**
		 * The list's forward action — "New …". Tier ①, and the only one: a list has
		 * exactly one thing you came to it to start. Anything else is a record
		 * action and belongs in the `PageHeader`.
		 */
		action?: Action;
		/** See `Surface.List`. */
		filters?: 'button' | 'words';
		/** Before the filter button. A year or account goes beside the page's title. */
		leading?: Snippet;
		/** Extra controls inside the FILTER PANEL — see `FilterButton.panel`.
		 *  Prefer this over `leading` for view options: the header's width
		 *  belongs to search, and a control there costs the list every time it
		 *  renders, whether or not anyone is adjusting the view. */
		panel?: Snippet;
		class?: string;
	} = $props();

	let field = $state<HTMLInputElement | null>(null);
	let bar = $state<HTMLElement | null>(null);
	let guarded = $state<Guarded>();
	onMount(() => {
		const ends = [
			offerActions({
				actions: () => (action && isReady(action) ? [action] : []),
				run: (a) => guarded?.run(a),
				at: () => bar
			})
		];
		return () => ends.forEach((end) => end());
	});
	// It comes and goes with the width and the filters.
	$effect(() => (field ? pageSearch(field) : undefined));
	/** From the field down into the rows. */
	function down(e: KeyboardEvent) {
		if (e.key !== 'ArrowDown') return;
		const first = bar
			?.closest('[data-region]')
			?.querySelector<HTMLElement>('[data-rows] [data-open][tabindex="0"]');
		if (!first) return;
		e.preventDefault();
		first.focus();
	}

	const s = getSurfaceContext();
	const kit = getKitContext();

	const filterable = $derived(s.facets.length > 0 || s.sortChoices.length > 0 || !!panel);
	const words = $derived(filters === 'words' && s.facets.length > 0);
	/** Too narrow for more than the field and one button. */
	const narrow = $derived((s.width ?? 1000) < 560);
	const columned = $derived(s.form === 'table' || s.form === 'rows');
	const show = $derived(s.searchable || filterable || !!action || !!leading || !!s.collapse);
</script>

{#if show}
	<Bar bind:element={bar} class="{words ? 'h-auto! min-h-(--bar) py-1' : ''} {klass}">
		{#if s.collapse && s.beside !== false}
			<!-- The list's collapse toggle — `Surface.Supporting`'s, mirrored.
			     The margin centres it 24px in from the
			     list's edge: exactly where `Split`'s collapsed 48px rail centres
			     its own glyph, so the control never moves between its states. -->
			<button
				type="button"
				class="vk-control ml-[calc(24px-var(--control)/2-var(--bar-inset))] inline-flex size-(--control) shrink-0 items-center justify-center rounded-md
				       text-muted-foreground transition-colors hover:bg-muted hover:text-foreground
				       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
				aria-label={kit.labels.hideList()}
				data-tip={kit.labels.hideList()}
				aria-expanded={true}
				onclick={() => s.collapse?.set(true)}
			>
				<PanelIcon side="left" open={true} />
			</button>
		{/if}

		{#if leading}{@render leading()}{/if}

		{#if words ? panel : filterable}<FilterButton {panel} />{/if}

		{#if words}
			<FilterField class="flex-1" bind:element={field} />
			{#if !narrow}
				<span class="shrink-0 text-xs text-muted-foreground tabular-nums" role="status"
					>{s.narrowing
						? kit.labels.narrowedCount({
								shown: kit.format.number(s.shown),
								total: kit.format.number(s.total)
							})
						: kit.labels.resultCount({ count: s.total, written: kit.format.number(s.total) })}</span
				>
				<SortButton />
			{/if}
		{:else if s.searchable}
			<SearchField
				class="flex-1"
				value={s.query}
				onsearch={(q) => s.browse.set('q', q as never)}
				bind:element={field}
				aria-keyshortcuts={ariaKeys(kitKeys.search)}
				onkeydown={down}
			/>
		{:else}
			<div class="flex-1"></div>
		{/if}

		{#if columned}<ColumnChoice />{/if}

		{#if action}
			<Button
				variant="primary"
				href={action.href}
				onclick={() => (action.href ? void action.onclick?.() : guarded?.run(action))}
				disabled={action.disabled || action.busy}
				shortcut={action.shortcut}
				title={action.title ?? action.label}
			>
				{#if action.icon}<Icon icon={action.icon} />{/if}
				<!-- The label collapses in a narrow list column so the search field
				     keeps its width — but ONLY when an icon is there to carry the
				     button. Collapsing unconditionally renders an empty button, which
				     is how the same trick fails in an action cluster. -->
				<span class={action.icon && (s.width ?? 1000) < 370 ? 'sr-only' : ''}>{action.label}</span>
			</Button>
		{/if}
	</Bar>
	<Guarded bind:this={guarded} />
{/if}
