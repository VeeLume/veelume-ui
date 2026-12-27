<script lang="ts" generics="T">
	/**
	 * Pick one or several from a collection — the shape stibu derived five
	 * times (`CustomerPicker`, `ProductPickerDialog`, `GiftCardPicker`,
	 * `VoucherPicker`, `ParticipantPicker`). The four named axes, absorbed
	 * without flags beyond the one that IS an axis:
	 *
	 *   store vs list   `items` is a reactive prop — pass `collection.all`
	 *                   or a local array, the picker cannot tell
	 *   single vs multi `multiple`; `onpick` always delivers an array
	 *                   (single = exactly one, immediately; multi = the
	 *                   selection, on confirm — ParticipantPicker's shape,
	 *                   selection surviving searches)
	 *   row rendering   the `row` snippet; label/detail text otherwise
	 *   inline vs dialog THIS component is the inline half — search + list,
	 *                   embeddable anywhere. `PickerDialog` is the modal
	 *                   wrapper, nothing more.
	 *
	 * Only the rows in sight are drawn, so it may have thousands of items.
	 *
	 * Deliberately chrome-free: no outer border, so the dialog and an inline
	 * host wrap it in their own frame.
	 */
	import type { Snippet } from 'svelte';
	import Button from '../actions/Button.svelte';
	import { getKitContext } from '../context/index.js';
	import { holds } from '../form/options.js';
	import SearchField from '../form/SearchField.svelte';
	import Icon from '../icon/Icon.svelte';
	import { createWindow } from '../window/index.svelte.js';

	let {
		items,
		key,
		label,
		detail = undefined,
		searchIn = undefined,
		multiple = false,
		confirmLabel = undefined,
		onpick,
		row = undefined,
		class: klass = ''
	}: {
		items: T[];
		key: (item: T) => string;
		label: (item: T) => string;
		/** Second line under the label in the default row. */
		detail?: (item: T) => string | null | undefined;
		/** What the search matches. Defaults to the label. */
		searchIn?: (item: T) => (string | null | undefined)[];
		multiple?: boolean;
		/** Multi only: the confirm button's verb — "Add", "Invite". Defaults to
		 *  the bag's Confirm; the picked count sits beside it either way. */
		confirmLabel?: string;
		/** Single: `[item]`, immediately. Multi: the selection, on confirm. */
		onpick: (picked: T[]) => void;
		/** Replaces a row's rendering; `pick` is select-or-toggle. */
		row?: Snippet<[{ item: T; picked: boolean; pick: () => void }]>;
		class?: string;
	} = $props();

	const kit = getKitContext();

	let search = $state('');
	// Reassigned on every toggle so the Set stays reactive — and it survives
	// searches on purpose: a whole workshop gets invited in one pass.
	let selected = $state<Set<string>>(new Set());

	const filtered = $derived.by(() => {
		if (!search.trim()) return items;
		const fields = searchIn ?? ((item: T) => [label(item)]);
		return items.filter((item) => holds(fields(item).filter(Boolean).join(' '), search));
	});
	const win = createWindow(() => filtered.length, { estimate: 48 });

	/** A search shows its first results, wherever the list stood. */
	function find(query: string) {
		search = query;
		win.scrollTo(0);
	}

	function pick(item: T) {
		if (!multiple) {
			onpick([item]);
			return;
		}
		const k = key(item);
		const next = new Set(selected);
		if (next.has(k)) next.delete(k);
		else next.add(k);
		selected = next;
	}

	function confirm() {
		onpick(items.filter((item) => selected.has(key(item))));
	}
</script>

{#snippet line(item: T, picked: boolean)}
	{#if row}
		{@render row({ item, picked, pick: () => pick(item) })}
	{:else}
		<button
			type="button"
			class="flex min-h-(--row) w-full items-center gap-(--gap) px-(--pad) py-1.5 text-left text-sm
			       hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none
			       focus-visible:ring-inset"
			aria-pressed={multiple ? picked : undefined}
			onclick={() => pick(item)}
		>
			<span class="min-w-0 flex-1">
				<span class="block truncate font-medium">{label(item)}</span>
				{#if detail?.(item)}
					<span class="block truncate text-xs text-muted-foreground">{detail(item)}</span>
				{/if}
			</span>
			{#if multiple && picked}
				<Icon icon="done" class="text-primary" />
			{/if}
		</button>
	{/if}
{/snippet}

<div class="flex min-h-0 flex-col {klass}">
	<div class="shrink-0 border-b border-border px-(--pad) py-(--gap)">
		<SearchField value={search} onsearch={find} />
	</div>

	<div class="min-h-0 flex-1 overflow-y-auto" {@attach win.container}>
		{#if filtered.length === 0}
			<p class="p-6 text-center text-sm text-muted-foreground">{kit.labels.empty()}</p>
		{:else}
			<ul class="relative" style:height={win.active ? `${win.height}px` : undefined}>
				{#each filtered.slice(win.start, win.end) as item, i (key(item))}
					<li
						data-index={win.start + i}
						{@attach win.item}
						class="border-b border-border last:border-b-0 {win.active
							? 'absolute inset-x-0 top-0'
							: ''}"
						style:transform={win.active ? `translateY(${win.tops[i]}px)` : undefined}
						aria-setsize={win.active ? filtered.length : undefined}
						aria-posinset={win.active ? win.start + i + 1 : undefined}
					>
						{@render line(item, selected.has(key(item)))}
					</li>
				{/each}
			</ul>
		{/if}
	</div>

	{#if multiple}
		<div
			class="flex shrink-0 items-center justify-between gap-2 border-t border-border px-(--pad) py-(--gap)"
		>
			<span class="text-xs tabular-nums text-muted-foreground">
				{kit.labels.selectedCount({ count: selected.size })}
			</span>
			<Button disabled={selected.size === 0} onclick={confirm}>
				{confirmLabel ?? kit.labels.confirm()}
			</Button>
		</div>
	{/if}
</div>
