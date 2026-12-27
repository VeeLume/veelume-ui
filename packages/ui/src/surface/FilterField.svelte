<script lang="ts">
	/**
	 * Search and filters in one field, for a large set with many of them. A filter in
	 * use stands in it as a word that can be taken out. What is typed is searched for
	 * at once, and the panel under the field shows the filters it could mean as well.
	 *
	 * With an empty field the panel shows every filter and how many rows each would
	 * leave. The arrow keys go through them and Enter takes one, which leaves the
	 * field ready for the next. Backspace in the empty field takes the last word out.
	 *
	 * On a phone the panel opens by its button, since the keyboard already takes half
	 * the screen from the list.
	 */
	import { getKitContext } from '../context/index.js';
	import { holds } from '../form/options.js';
	import Icon from '../icon/Icon.svelte';
	import { ariaKeys, kitKeys } from '../keys/index.js';
	import Popup from '../popup/Popup.svelte';
	import TextButton from '../actions/TextButton.svelte';
	import { cut } from '../card/types.js';
	import { getSurfaceContext } from './context.js';
	import SortChoice from './SortChoice.svelte';
	import type { FacetDef } from './types.js';
	import { scrollToElement } from '../scroll/index.js';

	let {
		placeholder = undefined,
		element: input = $bindable(null),
		class: klass = ''
	}: {
		/** Names what is searched, where that is not plain to see. */
		placeholder?: string;
		/** The input itself, to put the focus there. */
		element?: HTMLInputElement | null;
		class?: string;
	} = $props();

	const s = getSurfaceContext();
	const kit = getKitContext();
	const uid = $props.id();

	/** So many values of one filter at first. */
	const FEW = 8;

	let open = $state(false);
	let active = $state(-1);
	let field = $state(0);
	/** Filters whose values are all shown. */
	let whole = $state.raw<string[]>([]);

	const narrow = $derived((s.width ?? 1000) < 560);
	const typed = $derived(s.query.trim());

	type Shown = {
		facet: FacetDef<never>;
		all: number;
		options: { value: string; label: string; index: number }[];
	};
	const panel = $derived.by((): Shown[] => {
		let index = 0;
		return s.facets.flatMap((facet) => {
			const fits = typed
				? facet.options.filter((o) => holds(`${facet.label} ${o.label}`, typed))
				: facet.options;
			if (!fits.length) return [];
			const picked = s.selectionOf(facet);
			// What is picked is never among those left out.
			const first = new Set(cut(fits, FEW));
			const some = fits.filter((o) => first.has(o) || picked.includes(o.value));
			const few = whole.includes(facet.id) || some.length + 1 >= fits.length ? fits : some;
			return [
				{
					facet: facet as unknown as FacetDef<never>,
					all: fits.length,
					options: few.map(({ value, label }) => ({ value, label, index: index++ }))
				}
			];
		});
	});
	const flat = $derived(panel.flatMap((g) => g.options.map((o) => ({ ...o, facet: g.facet }))));
	/** Taking a filter that was typed empties the search, so its letters don't count. */
	const counts = $derived(typed ? s.unsearchedCounts : s.counts);
	const shows = $derived(open && (panel.length > 0 || (narrow && s.sortChoices.length > 0)));

	function show() {
		if (!open) active = -1;
		open = true;
	}
	function hide() {
		open = false;
		active = -1;
		whole = [];
	}
	function take(facet: FacetDef<never>, value: string) {
		// The words typed to find the filter are not searched for any more.
		s.pick(facet as never, value, !!typed);
		active = -1;
		if (!narrow) input?.focus();
	}
	function search(text: string) {
		s.browse.set('q', text as never);
		active = -1;
		if (!narrow) open = true;
	}

	function key(e: KeyboardEvent) {
		if (e.isComposing) return;
		const last = flat.length - 1;
		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			if (last < 0) return;
			e.preventDefault();
			if (!open) return show();
			if (e.key === 'ArrowDown') active = active >= last ? 0 : active + 1;
			else active = active <= 0 ? last : active - 1;
		} else if (e.key === 'Enter') {
			e.preventDefault();
			const at = flat[active];
			if (open && at) take(at.facet, at.value);
			else hide();
		} else if (e.key === 'Escape') {
			if (!open && !s.query) return;
			e.preventDefault();
			e.stopPropagation();
			if (shows) hide();
			else search('');
			open = false;
		} else if (e.key === 'Backspace' && !s.query) {
			const word = s.picked.at(-1);
			if (word) s.pick(word.facet, word.value);
		} else if (e.key === 'Tab') hide();
	}
	$effect(() => {
		if (active < 0) return;
		const option = document.getElementById(`${uid}-${active}`);
		if (option) scrollToElement(option, { move: 'jump' });
	});
</script>

<div class="relative min-w-0 {klass}" bind:clientWidth={field}>
	<!-- Above the layer that closes the panel, so a press in the field stays there. A
	     press beside the words is meant for the text. -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="vk-field vk-control flex min-h-(--control) min-w-0 cursor-text items-center gap-1 pr-1 {open
			? 'relative z-50'
			: ''}"
		data-open={shows || undefined}
		onmousedown={(e) => {
			if ((e.target as HTMLElement).closest('button, input')) return;
			e.preventDefault();
			input?.focus();
			if (!narrow) show();
		}}
	>
		<Icon icon="search" class="pointer-events-none ml-2.5 shrink-0 text-muted-foreground" />
		<div class="flex min-w-0 flex-1 flex-wrap items-center gap-1 py-0.5 pl-1">
			{#each s.picked as word (`${word.facet.id} ${word.value}`)}
				<span
					class="flex h-[calc(var(--control)-10px)] max-w-full min-w-0 items-center rounded-sm bg-accent pl-1.5
					       text-xs font-medium text-accent-foreground"
				>
					<span class="mr-1 font-normal opacity-75">{word.facet.label}</span>
					<span class="truncate">{word.label}</span>
					<button
						type="button"
						class="grid h-full w-5 shrink-0 place-items-center rounded-sm hover:text-primary
						       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
						aria-label={kit.labels.removeOne({ name: `${word.facet.label} ${word.label}` })}
						onclick={() => {
							s.pick(word.facet, word.value);
							input?.focus();
						}}><Icon icon="close" size={12} /></button
					>
				</span>
			{/each}
			<input
				bind:this={input}
				type="text"
				role="combobox"
				autocomplete="off"
				spellcheck="false"
				aria-keyshortcuts={ariaKeys(kitKeys.search)}
				aria-label={placeholder ?? kit.labels.searchOrFilter()}
				aria-expanded={shows}
				aria-controls="{uid}-panel"
				aria-autocomplete="list"
				aria-activedescendant={shows && active >= 0 ? `${uid}-${active}` : undefined}
				placeholder={s.picked.length ? undefined : (placeholder ?? kit.labels.searchOrFilter())}
				class="h-[calc(var(--control)-6px)] min-w-24 flex-1 bg-transparent px-1 text-inherit outline-none"
				value={s.query}
				oninput={(e) => search(e.currentTarget.value)}
				onclick={() => {
					if (!narrow) show();
				}}
				onkeydown={key}
			/>
		</div>
		{#if s.query || s.picked.length}
			<button
				type="button"
				class="grid h-[calc(var(--control)-4px)] w-7 shrink-0 place-items-center rounded-md text-muted-foreground
				       hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
				aria-label={kit.labels.clear()}
				data-tip={kit.labels.clear()}
				onclick={() => {
					s.browse.reset();
					hide();
					input?.focus();
				}}><Icon icon="close" /></button
			>
		{/if}
		<button
			type="button"
			class="grid h-[calc(var(--control)-4px)] w-7 shrink-0 place-items-center rounded-md text-muted-foreground
			       hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
			aria-label={s.picked.length
				? kit.labels.filtersOn({ count: s.picked.length })
				: kit.labels.filters()}
			aria-expanded={shows}
			data-tip={kit.labels.filters()}
			onclick={() => (open ? hide() : show())}
		>
			<Icon icon="filter" weight={s.picked.length ? 'fill' : 'regular'} />
		</button>
	</div>

	<Popup
		open={shows}
		onclose={hide}
		through
		label={kit.labels.filters()}
		class="max-h-[min(28rem,70vh)]"
	>
		<!-- The focus stays in the field. -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			style:width="{field}px"
			class="p-3"
			onmousedown={(e) => {
				if (!(e.target as HTMLElement).closest('input')) e.preventDefault();
			}}
		>
			{#if narrow && !typed}<SortChoice class="mb-3 border-b border-border px-2 pb-3" />{/if}
			<div
				id="{uid}-panel"
				role="listbox"
				aria-multiselectable="true"
				aria-label={kit.labels.filters()}
				class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,12rem),1fr))] gap-x-4 gap-y-3"
			>
				{#each panel as g (g.facet.id)}
					<div role="group" aria-label={g.facet.label} class="min-w-0">
						<div class="px-2 pb-1 text-xs font-medium text-muted-foreground">{g.facet.label}</div>
						{#each g.options as o (o.value)}
							{@const on = s.selectionOf(g.facet as never).includes(o.value)}
							{@const count = counts[g.facet.id]?.[o.value] ?? 0}
							<!-- svelte-ignore a11y_click_events_have_key_events -->
							<div
								id="{uid}-{o.index}"
								role="option"
								tabindex="-1"
								aria-selected={on}
								class="flex min-h-[calc(var(--control)-4px)] cursor-pointer items-center gap-2 rounded-sm px-2 text-sm
								       {on ? 'bg-accent font-medium' : o.index === active ? 'bg-muted' : ''}
								       {on && o.index === active ? 'ring-1 ring-primary ring-inset' : ''}
								       {count || on ? '' : 'text-muted-foreground opacity-60'}"
								onclick={() => take(g.facet, o.value)}
								onmousemove={() => (active = o.index)}
							>
								<span class="min-w-0 flex-1 wrap-break-word">{o.label}</span>
								<span class="shrink-0 text-xs text-muted-foreground tabular-nums"
									>{kit.format.number(count)}</span
								>
								<span class="w-3.5 shrink-0 text-primary"
									>{#if on}<Icon icon="done" size={14} />{/if}</span
								>
							</div>
						{/each}
						{#if g.options.length < g.all}
							<div class="px-2 pt-1 text-xs">
								<TextButton onclick={() => (whole = [...whole, g.facet.id])}
									>{kit.labels.showAll({ count: kit.format.number(g.all) })}</TextButton
								>
							</div>
						{/if}
					</div>
				{/each}
			</div>
		</div>
	</Popup>
</div>
