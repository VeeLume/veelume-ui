<script lang="ts" generics="R extends Row">
	/**
	 * The list pane: its own header, its rows, and the four states it can be in.
	 *
	 * The header is a CHILD, not a sibling, because search and filters belong to
	 * the list — see `ListHeader` for what that containment buys. A page-level bar
	 * is the escalation case (`Surface.Toolbar`), not the default.
	 *
	 * `form` says how the rows are drawn: as a list, in aligned columns, as a table
	 * or as tiles. Where the list is narrow it is always the list, so an app writes
	 * nothing for a phone.
	 *
	 * `status` is passed in rather than read from a collection: a surface may draw
	 * on several sources (reference + overlay), so only the caller knows which
	 * one's status the list should reflect.
	 *
	 * Note `refreshing` keeps the rows on screen. That is the whole point of the
	 * status union — a background revalidation must not blank out good data.
	 */
	import { tick, untrack, type Snippet } from 'svelte';
	import ListHeader from './ListHeader.svelte';
	import Button from '../actions/Button.svelte';
	import Spinner from '../actions/Spinner.svelte';
	import { getKitContext } from '../context/index.js';
	import { breakpoints } from '../theme/breakpoints.svelte.js';
	import Age from '../state/Age.svelte';
	import Failed from '../state/Failed.svelte';
	import FailedPart from '../state/FailedPart.svelte';
	import NothingMatches from '../state/NothingMatches.svelte';
	import NothingYet from '../state/NothingYet.svelte';
	import { causeOf, sampleRows } from '../state/types.js';
	import { createWaiting } from '../state/waiting.svelte.js';
	import { getSurfaceContext } from './context.js';
	import type { ScrollHow, Scroller } from '../scroll/index.js';
	import { createWindow } from '../window/index.svelte.js';
	import { goto } from '$app/navigation';
	import PointMenu from '../actions/PointMenu.svelte';
	import { menuPress } from '../actions/press.js';
	import { isShortcut } from '../keys/index.js';
	import { createReorder } from '../reorder/index.svelte.js';
	import { createCursor } from './cursor.svelte.js';
	import { cellOf, isRight, totalOf, tracksOf, write } from '../table/types.js';
	import GroupFold from './GroupFold.svelte';
	import ListRow from './ListRow.svelte';
	import RowLead from './RowLead.svelte';
	import TableHead from './TableHead.svelte';
	import TableRow from './TableRow.svelte';
	import TableSums from './TableSums.svelte';
	import Tile from './Tile.svelte';
	import { linesOf } from './tree.js';
	import { isGroupHeader } from './types.js';
	import type { GroupHeader, ListEntry, ListForm, Row } from './types.js';
	import type { Action } from '../actions/types.js';
	import type { KitError, Status } from '../collection/types.js';

	let {
		form = 'list',
		status = 'ready',
		error = undefined,
		fetching = undefined,
		hasMore = false,
		onloadmore = undefined,
		updatedAt = undefined,
		staleAfter = undefined,
		onrefresh = undefined,
		sample = sampleRows(6, { subtitle: true, trailing: true }) as R[],
		selected = undefined,
		filters = 'button',
		move = undefined,
		menu = undefined,
		action = undefined,
		scroll = undefined,
		onselect,
		header,
		headerLeading,
		headerPanel,
		row,
		group,
		picture,
		empty,
		class: klass = ''
	}: {
		/** Aligned rows and a table draw the descriptor's `columns`. */
		form?: ListForm;
		status?: Status;
		/** Why it failed (`view.error`). Rows that are already here stay, with the
		 *  failure above them; without any it takes their place. */
		error?: KitError;
		/**
		 * A background fetch is running: a bar moves along the top of the rows.
		 * Passed like `status`, and for the same reason: only the caller knows
		 * which source's activity the list should reflect. Left out, it follows
		 * `status`, so a list that is `refreshing` always shows it.
		 */
		fetching?: boolean;
		/** The source stopped at its cap — more exists. Enables "Load more". */
		hasMore?: boolean;
		/** Extend the truncated set. Without it, `hasMore` renders nothing. */
		onloadmore?: () => void;
		/**
		 * When the data was last confirmed fresh (`view.updatedAt`).
		 */
		updatedAt?: number;
		/**
		 * How old the data may be before its age shows at the foot, in ms. Only the
		 * page knows that, so without it no age shows. A page with one list says
		 * it in its header instead (`PageHeader`'s `age`).
		 */
		staleAfter?: number;
		/** The rows to draw while the first ones are on their way, for a list
		 *  whose `row` needs more than a `Row` has. */
		sample?: R[];
		/** Re-read on demand: Refresh beside the age, Try again after a failure.
		 *  Without it neither button renders. */
		onrefresh?: () => void;
		/** To move the rows from outside: `createScroller()`. `scroll.to(key)` finds a row
		 *  also while it is too far away to be drawn. */
		scroll?: Scroller;
		/** Overrides Root's `selected` for the rare surface with two lists. */
		selected?: string | null;
		/**
		 * How filters are reached. `button`: a panel beside the search, for a list
		 * that is narrow or all of one kind. `words`: they stand in the search field
		 * and are found by typing, for a large set with many of them.
		 */
		filters?: 'button' | 'words';
		/**
		 * The rows have an order of the user's: stores a row at another place, counted
		 * in the finished order. The handles go while a search, a filter or a sort
		 * shows another order, and in a list too long to draw whole.
		 */
		move?: (row: R, to: number) => Promise<unknown> | void;
		/**
		 * What can be done with a row, in a menu by the other mouse button, the Menu key
		 * or a finger that stays. Their shortcuts work on the row the focus is on. Nobody
		 * can see this menu, so its actions are on the record as well.
		 */
		menu?: (row: R) => readonly Action[];
		/** The list's one forward action — "New …". Rendered in the header. */
		action?: Action;
		onselect?: (row: R) => void;
		/**
		 * Replace the whole header band. The escape hatch, one level down.
		 *
		 * ⚑ A replacing header OWNS THE COUNT. It sits where the count belongs
		 * and knows what it shows; a second count strip under it would restate
		 * it, and appearing only while narrowing it shoves the rows down on the
		 * very click that narrowed them. So with `header` supplied the strip
		 * does not render.
		 */
		header?: Snippet;
		/** Prepend to the default header, keeping search and filters. */
		headerLeading?: Snippet;
		/** Extra controls inside the filter panel — view options like a grouping
		 *  toggle, which would otherwise eat the header width search needs. */
		headerPanel?: Snippet;
		/** Replace what a row of the list form shows. */
		row?: Snippet<[R, boolean]>;
		/** Replace the default section header — for aggregates the default
		 *  can't know about (Hearth's owned x/y reads the entry's `rows`). */
		group?: Snippet<[GroupHeader<R>]>;
		/** On a tile, in place of the `image` of its row. */
		picture?: Snippet<[R]>;
		/** Nobody has made anything yet: a `<NothingYet>` with the app's words. A
		 *  search or filter that finds nothing is the list's own to say. */
		empty?: Snippet;
		class?: string;
	} = $props();

	const s = getSurfaceContext<R>();
	const kit = getKitContext();

	const openKey = $derived(selected !== undefined ? selected : s.selected);
	const busy = $derived(fetching ?? status === 'refreshing');
	const waiting = createWaiting(() => status === 'loading' && s.visible.length === 0);

	/** The rows are here, but could not be read again. They stay. */
	const kept = $derived(status === 'error' && s.visible.length > 0);
	/** What went wrong, why, and how old the rows are, a sentence each. */
	const keptBecause = $derived(
		[
			kit.labels.refreshFailed(),
			causeOf(error, kit.labels).text,
			updatedAt === undefined
				? undefined
				: kit.labels.updatedAt({ when: kit.format.age(updatedAt) })
		]
			.filter(Boolean)
			.map((sentence) => `${sentence}.`)
			.join(' ')
	);
	/** What hides rows, by name: the searched words and the filters in use. */
	const hiders = $derived([
		...(s.query.trim() ? [`“${s.query.trim()}”`] : []),
		...s.facets.filter((f) => s.selectionOf(f).length).map((f) => f.label)
	]);

	// ── its form ─────────────────────────────────────────────────────────────
	/** Below this no table can be read, and a list can. */
	const NARROW = 560;
	/** As narrow as a tile gets before there is one less in a line. */
	const TILE = 176;

	let width = $state<number>();
	const room = $derived(width && breakpoints.room(width));
	const drawn = $derived(form !== 'list' && room && room < NARROW ? 'list' : form);
	const inColumns = $derived((drawn === 'rows' || drawn === 'table') && s.columns.length > 0);
	$effect(() => s.setLayout(drawn, room));

	/** The user's own order, while it is the one on screen. */
	const movable = $derived(
		!!move &&
			drawn !== 'tiles' &&
			!s.narrowing &&
			!s.browse.values.sort &&
			!s.groupDepth &&
			!s.nested &&
			s.visible.length <= 200
	);
	let list = $state<HTMLElement | null>(null);
	let said = $state('');
	const order = createReorder<R>({
		rows: () => s.visible,
		key: (r) => r.key,
		move: (r, to) => move?.(r, to),
		element: () => list,
		labels: () => kit.labels,
		onplaced: (r, place, count) => (said = kit.labels.movedTo({ name: r.title, place, count }))
	});
	function backWhy(r: R) {
		if (order.failed?.key !== r.key) return null;
		const { text, details } = causeOf(order.failed.error, kit.labels);
		return [kit.labels.saveFailed(), text ?? details].filter(Boolean).join('. ');
	}

	/** Room before the first text of a table, in rem. */
	const lead = $derived((movable ? 1.75 : 0) + (s.nested ? 1.75 : 0));
	// From all rows and not only those that fit the search: columns that change
	// their width with every letter cannot be read.
	const tracks = $derived.by(() => {
		if (!inColumns) return { columns: '', min: '', chars: [] };
		return tracksOf(
			s.columns,
			s.rows,
			(c, r) => cellOf(c, r, kit.format, kit.labels).text,
			(c) => (c.total ? write(c, totalOf(c, s.rows), kit.format, kit.labels).text : ''),
			lead + (s.nested ? 1.25 : 0)
		);
	});
	const rights = $derived(inColumns ? s.columns.map((c) => isRight(c, s.rows)) : []);
	const sums = $derived(drawn === 'table' && s.columns.some((c) => c.total));
	let scrolled = $state(false);

	const lanes = $derived(Math.max(1, Math.floor(((room ?? NARROW) - 16) / (TILE + 12))));
	/** Rows and headings as they stand below each other; tiles by the line. */
	const lines = $derived.by((): readonly (ListEntry<R> | ListEntry<R>[])[] => {
		if (movable) return order.rows as R[];
		if (drawn !== 'tiles') return s.entries;
		const own = s.nested
			? s.entries.filter((e) => isGroupHeader(e) || !s.placeOf(e.key)?.depth)
			: s.entries;
		return linesOf(own, lanes, isGroupHeader);
	});
	const keyOf = (line: ListEntry<R> | ListEntry<R>[]) =>
		Array.isArray(line) ? `${line[0]?.key}` : line.key;
	const pictures = $derived(drawn === 'tiles' && s.rows.some((r) => r.image));

	/**
	 * A closed group stands at the end of the list, where its rows would open out of
	 * sight: the list moves on until the first few can be seen.
	 */
	function toggleGroup(h: GroupHeader<R>) {
		s.toggleGroup(h.key);
		if (h.open) return;
		void tick().then(() => {
			const first = lineOf(h.key);
			if (first >= 0) win.scrollTo(Math.min(first + 4, lines.length - 1), { move: 'smooth' });
		});
	}

	/**
	 * What was pressed stays under the pointer. Opening a row only ever adds below
	 * it, but where one row at a time is open, another one above it closes.
	 */
	function toggle(key: string, from: HTMLElement | null) {
		const line = from?.closest('li');
		const before = line?.getBoundingClientRect().top;
		s.toggle(key);
		if (!line || before === undefined) return;
		void tick().then(() => {
			const box = line.closest<HTMLElement>('[data-rows]');
			if (box && line.isConnected) box.scrollTop += line.getBoundingClientRect().top - before;
		});
	}

	// Viewport windowing — neutral below its threshold, so a short list renders
	// exactly as before. Engages by size, not by prop: a rendering strategy is
	// the kit's business, not a flag the consumer has to remember.
	//
	// Windowed over ENTRIES, not rows: section headers are entries like any
	// other, measured by the same ResizeObserver — which is also why sticky
	// headers are deliberately not offered. `position: sticky` dies inside a
	// `translateY`-positioned entry (the transform establishes the containing
	// block), so sticky and windowing conflict structurally, not by oversight.
	// Another order, search or filter is another list, and begins at its first row.
	const shownBy = $derived(
		JSON.stringify([s.browse.values.sort, s.query, s.facets.map((f) => s.selectionOf(f))])
	);
	let rowsBox = $state<HTMLElement | null>(null);
	let shownLast: string | null = null; // deliberately not $state
	$effect(() => {
		if (shownLast !== null && shownLast !== shownBy && rowsBox) rowsBox.scrollTop = 0;
		shownLast = shownBy;
	});

	let head = $state(0);
	let foot = $state(0);
	const win = createWindow(() => lines.length, {
		covered: () => (inColumns ? head + foot : 0)
	});
	const windowed = $derived(lines.slice(win.start, win.end));
	const lineOf = (key: string) =>
		lines.findIndex((line) =>
			Array.isArray(line) ? line.some((e) => e.key === key) : line.key === key
		);
	function toRow(key: string, how: ScrollHow) {
		const line = lineOf(key);
		if (line < 0) return false;
		win.scrollTo(line, how);
		return true;
	}

	// ── the keyboard ─────────────────────────────────────────────────────────
	const keysIn = (line: ListEntry<R> | ListEntry<R>[]) =>
		(Array.isArray(line) ? line : [line]).flatMap((e) =>
			isGroupHeader(e) && e.open === undefined ? [] : [e.key]
		);
	/** With those that others opened. */
	const drawnRows = $derived(s.entries.filter((e): e is R => !isGroupHeader(e)));
	const cursor = createCursor({
		lines: () => lines.map(keysIn),
		rows: () => drawnRows,
		rendered: () => windowed.map(keysIn),
		open: () => openKey,
		element: () => list,
		scrollTo: (line) => win.scrollTo(line),
		follow: (key) => {
			// Beside the list the record follows. Where they take turns, moving on would
			// take the list away.
			if (!s.beside || key === openKey) return;
			const r = drawnRows.find((v) => v.key === key);
			if (r && !r.failed) open(r, openKey != null);
		}
	});
	$effect(() => {
		void lines;
		untrack(() => cursor.changed());
	});
	/** `instead`: moving through ten rows is not ten steps back. */
	function open(r: R, instead = false) {
		if (r.href) void goto(r.href, { replaceState: instead, keepFocus: true, noScroll: true });
		if (r.href || onselect) onselect?.(r);
	}
	const edits = $derived(inColumns && s.columns.some((c) => c.edit));
	/** A row that opens nothing is still a stop when keys do something with it. */
	const acts = $derived(!!menu || movable || s.nested || edits);

	let pointed = $state<PointMenu>();
	const rowAt = (target: EventTarget | null) => {
		const key = cursor.keyAt(target);
		return key === null ? undefined : drawnRows.find((r) => r.key === key);
	};

	function onkeydown(e: KeyboardEvent) {
		if (e.defaultPrevented || e.isComposing) return;
		const target = e.target as HTMLElement;
		const done = () => (e.preventDefault(), e.stopPropagation());
		const r = rowAt(e.target);
		if (!r) {
			const key = cursor.keyAt(target);
			const h = s.entries.find((v) => v.key === key);
			if (!h || !isGroupHeader(h) || e.ctrlKey || e.metaKey || e.altKey) return;
			if (e.key === (h.open ? 'ArrowLeft' : 'ArrowRight')) return (done(), toggleGroup(h));
			if (cursor.press(e, h.key)) done();
			return;
		}
		if (target.matches('input, textarea, select, [contenteditable]')) {
			// Out of a cell and back to its row. What was typed is put back first.
			if (e.key === 'Escape') (done(), cursor.focus(r.key));
			return;
		}
		const wanted = menu?.(r).find((a) => a.shortcut && isShortcut(e, a.shortcut));
		if (wanted) return (done(), pointed?.run(wanted));
		const by = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
		if (by && movable && e.altKey) return (done(), void order.nudge(by, r.key, target));
		if (e.ctrlKey || e.metaKey || e.altKey) return;

		const opener = target.matches('[data-open]');
		const place = s.placeOf(r.key);
		if (place?.under && opener && !place.forced) {
			if (e.key === 'ArrowRight' && !place.open) return (done(), s.toggle(r.key));
			if (e.key === 'ArrowLeft' && place.open) return (done(), s.toggle(r.key));
		}
		// Into what is open, and out of it to what it is under.
		if (place && opener && (e.key === 'ArrowRight' ? place.open : e.key === 'ArrowLeft')) {
			const at = drawnRows.findIndex((v) => v.key === r.key);
			const to =
				e.key === 'ArrowRight'
					? drawnRows[at + 1]
					: drawnRows.slice(0, at).findLast((v) => (s.placeOf(v.key)?.depth ?? 0) < place.depth);
			if (to) return (done(), cursor.go(to.key));
		}
		const cell = () =>
			target.closest('[data-key]')?.querySelector<HTMLElement>('input[data-column]');
		const opens = !!(r.href || onselect);
		if (opener && (e.key === 'F2' || (e.key === 'Enter' && !opens)) && cell()) {
			return (done(), cell()?.focus());
		}
		// A link knows Enter only.
		if (e.key === ' ' && opener && r.href) return (done(), target.click());
		if (cursor.press(e, r.key)) done();
	}

	/**
	 * Selection is followed into view — automatically, and with no prop.
	 *
	 * Every donor hand-rolls this, and the consumer cannot do it correctly
	 * above the windowing threshold anyway (the row may not be in the DOM, so
	 * `scrollIntoView` has nothing to call). `nearest` means a click on an
	 * already-visible row scrolls nothing, so the only times it moves are the
	 * ones that need it: back/forward, a deep link, a tab activated from the
	 * strip, or a neighbour promoted when a tab closed.
	 *
	 * Three things here are load-bearing, and each was a bug first:
	 *
	 * ⚑ `lastFollowed` is committed only on SUCCESS. A deep link arrives before
	 *   the data does, so the first run finds nothing; marking the key followed
	 *   there means the row never gets scrolled to when the set fills.
	 *
	 * ⚑ `status` is the retry trigger, NOT the entry list. Reading `s.entries`
	 *   tracked would reach the collection's lazy `ensure()`, which writes the
	 *   set it just read — the documented `effect_update_depth_exceeded` trap.
	 *   `status` is a plain prop, it already changes exactly when data arrives,
	 *   and it costs nothing.
	 *
	 * ⚑ Guarded on the KEY, not the index: `entries` changes on every filter
	 *   keystroke, and re-running then would fight a user who scrolled away
	 *   while typing.
	 */
	let lastFollowed: string | null = null; // deliberately not $state
	$effect(() => {
		const key = openKey;
		// Tracked purely as the "data may have arrived" signal.
		void status;
		if (!key) {
			lastFollowed = null;
			return;
		}
		if (key === lastFollowed) return;
		// One that is past or finished may be in a closed group.
		untrack(() => s.reveal(key));
		const index = untrack(() => lineOf(key));
		// Absent (still loading, or filtered out) — leave the key unfollowed so
		// the next status change tries again.
		if (index < 0) return;
		// A list that opens is there at once; one that is being looked at moves.
		const move = lastFollowed === null ? 'jump' : 'smooth';
		lastFollowed = key;
		void tick().then(() => win.scrollTo(index, { move }));
	});

	/**
	 * One-directional indentation: a header sits at its level's edge, every row
	 * one step past the DEEPEST level — content always right of its label, so
	 * the nesting can never read backwards. Legal without per-row depth because
	 * sections are UNIFORM: `groupDepth` is a surface constant, which a tree
	 * could never claim: rows under rows are indented one by one, by their place.
	 * Ungrouped surfaces get 0 and render byte-identical to before.
	 */
	const INDENT = 12;
	const indentOf = (e: ListEntry<R> | ListEntry<R>[]) => {
		if (drawn !== 'list' || Array.isArray(e)) return 0;
		return (isGroupHeader(e) ? e.level : s.groupDepth) * INDENT;
	};
</script>

{#snippet section(h: GroupHeader<R>)}
	{#snippet fold(content: Snippet)}
		<GroupFold
			key={h.key}
			open={!!h.open}
			stop={cursor.stop === h.key}
			ontoggle={() => toggleGroup(h)}
			class={inColumns ? '-ml-1 h-full rounded-sm pl-1' : 'px-(--pad) *:first:-ml-1.5'}
			>{@render content()}</GroupFold
		>
	{/snippet}
	<!-- A header is NOT a row: never selectable, never expandable, skipped by
	     `onselect`. The default shows label · visible count; the `group`
	     snippet replaces it when a consumer wants aggregates.

	     ⚑ Hierarchy is typography PLUS one-directional indentation: the header
	     sits at its level's edge and content indents PAST it (see indentOf).
	     Header species still differ — level 0 a heading, deeper levels a muted caption,
	     because indent alone cannot separate a label from a row title. -->
	{#if group}
		{#if h.open === undefined}{@render group(h)}{:else}{@render fold(own)}{/if}
		{#snippet own()}{@render group?.(h)}{/snippet}
	{:else if inColumns}
		<TableSums
			label={h.label}
			count={h.rows.length}
			level={h.level}
			rows={h.rows}
			columns={s.columns}
			tracks={tracks.columns}
			{rights}
			fold={h.open === undefined ? undefined : fold}
		/>
	{:else if h.open !== undefined}
		<!-- A line above it, since it ends the rows before it and does not name them. -->
		<div class="pt-2">
			<div class="border-t border-border bg-muted/50 {h.open ? '' : 'border-b'}">
				{@render fold(label)}
			</div>
		</div>
		{#snippet label()}
			<span class="flex min-h-(--row) items-center gap-2 text-sm font-semibold">
				<span class="truncate">{h.label}</span>
				<span class="shrink-0 text-xs font-normal tabular-nums text-muted-foreground"
					>{kit.format.number(h.rows.length)}</span
				>
			</span>
		{/snippet}
	{:else if h.level === 0}
		<div class="flex items-baseline gap-2 px-(--pad) pt-4 pb-1 text-sm font-semibold">
			<span class="truncate">{h.label}</span>
			<span class="shrink-0 text-xs font-normal tabular-nums text-muted-foreground"
				>{kit.format.number(h.rows.length)}</span
			>
		</div>
	{:else}
		<div
			class="flex items-baseline gap-2 px-(--pad) pt-2.5 pb-1 text-xs font-medium
			       text-muted-foreground"
		>
			<span class="truncate">{h.label}</span>
			<span class="shrink-0 tabular-nums opacity-70">{kit.format.number(h.rows.length)}</span>
		</div>
	{/if}
{/snippet}

{#snippet entry(r: R, i: number)}
	{@const isSelected = openKey === r.key}
	{@const place = s.placeOf(r.key)}
	{@const problem = movable ? backWhy(r) : null}
	{#snippet before()}
		<RowLead
			name={r.title}
			handle={movable ? order.handle(r) : undefined}
			held={movable && order.look(r, i)?.held}
			nested={s.nested}
			{place}
			ontoggle={() => toggle(r.key, document.activeElement as HTMLElement | null)}
		/>
	{/snippet}
	{#if inColumns}
		<TableRow
			row={r}
			columns={s.columns}
			tracks={tracks.columns}
			{rights}
			selected={isSelected}
			{onselect}
			{place}
			lead={movable || s.nested ? before : undefined}
			stop={cursor.stop === r.key}
			{acts}
			index={win.active ? win.start + i + 2 : undefined}
		/>
	{:else}
		<ListRow
			row={r}
			selected={isSelected}
			{onselect}
			{place}
			lead={movable || s.nested ? before : undefined}
			stop={cursor.stop === r.key}
			{acts}
			children={row ? own : undefined}
		/>
	{/if}
	{#snippet own()}{@render row?.(r, isSelected)}{/snippet}
	{#if problem}<p class="px-(--pad) pb-1.5 text-xs text-destructive">{problem}</p>{/if}
{/snippet}

{#snippet waitingRow()}
	<div
		class="vk-line relative grid min-h-(--row) items-center pr-2 text-sm"
		style:grid-template-columns={tracks.columns}
	>
		{#each s.columns as c, i (c.id)}
			<div class="flex min-w-0 px-2 {i ? '' : 'pl-(--pad)'} {rights[i] ? 'justify-end' : ''}">
				<span>{'n'.repeat(Math.max(3, Math.round((tracks.chars[i] ?? 8) * 0.55)))}</span>
			</div>
		{/each}
	</div>
{/snippet}

<div
	data-region
	class="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-card {klass}"
	bind:clientWidth={width}
>
	{#if header}
		{@render header()}
	{:else}
		<ListHeader {action} {filters} leading={headerLeading} panel={headerPanel} />
	{/if}

	{#if s.narrowing && !header && (filters === 'button' || (room ?? NARROW) < NARROW)}
		<!-- Only while narrowing. Unnarrowed this row would restate the list and
		     cost its height on every surface forever; narrowed it answers the
		     question the user just asked. -->
		<div
			class="shrink-0 border-b border-border px-(--pad) py-1 text-xs text-muted-foreground tabular-nums"
		>
			{kit.labels.narrowedCount({
				shown: kit.format.number(s.shown),
				total: kit.format.number(s.total)
			})}
		</div>
	{/if}

	{#if kept}
		<FailedPart
			cause={keptBecause}
			onretry={onrefresh}
			class="shrink-0 border-b border-border bg-destructive-tint px-(--pad) py-1.5"
		/>
	{/if}

	<!-- Over the rows' top edge and taking no height, so it never shifts them. -->
	<div class="relative z-10 h-0 shrink-0" aria-hidden="true">
		{#if busy && s.visible.length > 0}
			<div class="absolute inset-x-0 top-0 h-[3px] overflow-hidden bg-accent">
				<div class="vk-sweep absolute inset-y-0 w-1/3 rounded-full bg-primary"></div>
			</div>
		{/if}
	</div>

	<div
		class="group/table min-h-0 flex-1 overflow-auto"
		data-rows
		bind:this={rowsBox}
		data-scrolled={scrolled || undefined}
		onscroll={(e) => (scrolled = e.currentTarget.scrollLeft > 0)}
		{@attach win.container}
		{@attach (box) => scroll?.connect(box, toRow)}
	>
		{#if s.visible.length === 0 && (status === 'loading' || waiting.shown)}
			<!-- Only when there is nothing to show yet: a filling set streams its
			     rows while `loading`, and those are worth more than bars. -->
			<div role="status">
				<span class="sr-only">{kit.labels.loading()}</span>
				<ul class="vk-waiting {waiting.shown ? '' : 'invisible'}" aria-hidden="true" inert>
					{#each sample as r, i (r.key)}
						<li>
							{#if inColumns}{@render waitingRow()}{:else}{@render entry(r, i)}{/if}
						</li>
					{/each}
				</ul>
			</div>
		{:else if status === 'error' && !kept}
			<Failed {error} onretry={onrefresh} {busy} class="min-h-full" />
		{:else if s.visible.length === 0 && s.narrowing}
			<NothingMatches
				by={hiders}
				hidden={hasMore ? undefined : s.total}
				onclear={() => s.browse.reset()}
				class="min-h-full"
			/>
		{:else if s.visible.length === 0}
			<div class="flex min-h-full flex-col">
				{#if empty}{@render empty()}{:else}<NothingYet />{/if}
			</div>
		{:else}
			<!--
				A long list is windowed: a spacer whose height only changes with
				MEASUREMENTS, rows placed by translateY. Scrolling moves and resizes
				nothing, which is what keeps a scrollbar thumb drag mapped 1:1 to the
				mouse. A short one stands in plain flow, and is measured all the same,
				since `scrollTo` computes from these heights at either size.
			-->
			<div
				role={inColumns ? 'table' : undefined}
				aria-rowcount={inColumns && win.active ? lines.length + 1 : undefined}
				style:min-width={tracks.min || undefined}
			>
				{#if inColumns && drawn === 'table'}
					<TableHead
						columns={s.columns}
						tracks={tracks.columns}
						{rights}
						{lead}
						bind:height={head}
					/>
				{/if}
				<svelte:element
					this={inColumns ? 'div' : 'ul'}
					bind:this={list}
					role={inColumns ? 'rowgroup' : undefined}
					{onkeydown}
					onfocusin={(e: FocusEvent) => cursor.entered(cursor.keyAt(e.target))}
					onfocusout={(e: FocusEvent) => {
						// From row to row it is still in the list.
						if (list?.contains(e.relatedTarget as Node | null)) return;
						cursor.left();
						if (movable) order.settle();
					}}
					{@attach menu &&
						menuPress((at) => {
							const r = rowAt(at.target);
							return !!r && !!pointed?.open(menu(r), r.title, at);
						})}
					class="isolate {drawn === 'tiles' ? 'pt-(--gap)' : ''}"
					style:position={win.active ? 'relative' : undefined}
					style:height={win.active ? `${win.height}px` : undefined}
				>
					{#each windowed as line, i (keyOf(line))}
						{@const look = movable ? order.look(line as R, i) : null}
						<svelte:element
							this={inColumns ? 'div' : 'li'}
							data-index={win.start + i}
							data-key={Array.isArray(line) || isGroupHeader(line) ? undefined : line.key}
							data-reorder={movable || undefined}
							role={inColumns ? 'none' : undefined}
							aria-setsize={win.active && !inColumns ? lines.length : undefined}
							aria-posinset={win.active && !inColumns ? win.start + i + 1 : undefined}
							class={look?.held
								? 'relative z-2 bg-card shadow-lg'
								: look
									? 'transition-transform duration-150'
									: ''}
							style:position={win.active ? 'absolute' : undefined}
							style:left={win.active ? '0' : undefined}
							style:right={win.active ? '0' : undefined}
							style:top={win.active ? '0' : undefined}
							style:transform={win.active
								? `translateY(${win.tops[i]}px)`
								: look?.by
									? `translateY(${look.by}px)`
									: undefined}
							style:padding-left={indentOf(line) ? `${indentOf(line)}px` : undefined}
							{@attach win.item}
						>
							{#if Array.isArray(line)}
								{#if isGroupHeader(line[0]!)}
									{@render section(line[0])}
								{:else}
									<div
										class="grid gap-(--gap) px-(--pad) pb-(--gap)"
										style:grid-template-columns="repeat({lanes}, minmax(0, 1fr))"
									>
										{#each line as r (r.key)}
											{#if !isGroupHeader(r)}
												<div class="min-w-0" data-key={r.key}>
													<Tile
														row={r}
														selected={openKey === r.key}
														stop={cursor.stop === r.key}
														{pictures}
														{onselect}
														{picture}
													/>
												</div>
											{/if}
										{/each}
									</div>
								{/if}
							{:else if isGroupHeader(line)}
								{@render section(line)}
							{:else}
								{@render entry(line, i)}
							{/if}
						</svelte:element>
					{/each}
				</svelte:element>
				{#if sums}
					<!-- Two pixels lower, or a row shows under it where the screen rounds. -->
					<div
						role="rowgroup"
						class="sticky -bottom-0.5 z-3 bg-card pb-0.5"
						bind:offsetHeight={foot}
					>
						<TableSums
							foot
							label={kit.labels.total()}
							rows={s.visible}
							columns={s.columns}
							tracks={tracks.columns}
							{rights}
						/>
					</div>
				{/if}
			</div>
		{/if}
	</div>

	{#if menu}<PointMenu bind:this={pointed} />{/if}
	{#if move}<span class="sr-only" role="status">{said}</span>{/if}

	{#if hasMore && onloadmore && status !== 'error'}
		<!-- Always in view while there is more, not at the end of the scroll: with
		     ten thousand rows held, nobody reaches the end to find it. -->
		<div
			class="vk-bar flex h-(--bar) shrink-0 items-center gap-2 border-t border-border px-(--pad) text-sm"
		>
			<span class="min-w-0 flex-1 truncate text-muted-foreground">{kit.labels.moreExist()}</span>
			<Button variant="secondary" disabled={busy} onclick={onloadmore}>
				{#if busy}<Spinner />{/if}{kit.labels.loadMore()}
			</Button>
		</div>
	{/if}

	{#if staleAfter !== undefined}
		<!-- At the bottom: something to know, not something to reach for. The bar
		     along the top already says that rows are being fetched. -->
		<Age
			at={updatedAt}
			limit={staleAfter}
			{onrefresh}
			class="shrink-0 border-t border-border px-(--pad) py-1.5"
		/>
	{/if}
</div>
