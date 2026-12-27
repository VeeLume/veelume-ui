/**
 * The surface pipeline — logic, no markup, so it is L1 even though only L2
 * components consume it.
 *
 *   scoped cache → derive rows → search → filter → sort → group  (→ window → render)
 *
 * ⚑ `derive` runs BEFORE `filter`, always. A catalog filters on properties that
 * only exist *after* derivation joins an overlay — Hearth filters on `owned`,
 * which no raw blueprint carries. A 1:1 CRUD surface cannot tell the two orders
 * apart, which is exactly why this has to be pinned deliberately rather than
 * discovered later by someone writing the first overlay filter.
 *
 * ⚑ `group` runs AFTER sort, for two reasons that are the same lesson again:
 * after filter so header counts describe the narrowed population (a header
 * claiming 8 rows above 3 visible ones lies the same way pre-derive facet
 * counts did), and after sort so within-group order IS the sort order and the
 * default group order (first appearance) inherits it — alphabetical rows give
 * alphabetical groups with no second comparator.
 */

import { fold } from '../form/options.js';
import { comparing, nextSort, readSort, shownColumns, writeSort } from '../table/types.js';
import type { Column } from '../table/types.js';
import { createExpansion, type Expansion } from './expansion.svelte.js';
import { anyFits, drawn, narrowed, sorted, type Node, type Place } from './tree.js';
import { makeGroupHeader } from './types.js';
import type {
	FacetDef,
	GroupDef,
	ListEntry,
	ListForm,
	Row,
	SortDef,
	SurfaceBrowse,
	SurfaceDescriptor
} from './types.js';

/**
 * Step 5 — partition sorted rows into sections, flattened for windowing.
 *
 * Recursive over levels (outermost first). Bucket insertion order is first
 * appearance; `compare` reorders keys when the domain has its own order.
 * Header keys are path-qualified with separators so a "Misc" subgroup under two
 * different parents cannot collide. The separator is one no partition key contains,
 * and not NUL, which no selector can name: a heading that folds is found by its key.
 *
 * Empty groups DO NOT EXIST by construction: sections are emitted from actual
 * rows, so a filter that empties a group removes its header, and filtering to
 * nothing yields no header skeleton — absence stays neutral.
 */
const SEP = '\u001f';
const groupKey = (path: readonly string[]) => `${SEP}group${SEP}${path.join(SEP)}`;

function groupRows<R extends Row>(
	rows: readonly R[],
	defs: GroupDef<R>[],
	/** The rows as they are drawn, with those they opened. */
	draw: (rows: R[]) => R[],
	/** Whether a group that can be closed is open. Undefined: none can be, right now. */
	isOpen: ((key: string) => boolean) | undefined
): ListEntry<R>[] {
	const build = (subset: readonly R[], level: number, above: string[]): ListEntry<R>[] => {
		const def = defs[level];
		const buckets = new Map<string, R[]>();
		for (const r of subset) {
			const k = def.key(r);
			const list = buckets.get(k);
			if (list) list.push(r);
			else buckets.set(k, [r]);
		}
		const keys = [...buckets.keys()];
		if (def.compare) keys.sort(def.compare);
		const last = keys.filter((k) => def.folded?.(k));
		const first = keys.filter((k) => !last.includes(k));
		// With nothing beside it, a closed group would be a list without a row.
		const folds = first.length ? isOpen : undefined;

		const out: ListEntry<R>[] = [];
		for (const k of [...first, ...last]) {
			const groupRows = buckets.get(k)!;
			const path = [...above, k];
			const entryKey = groupKey(path);
			const open = last.includes(k) ? folds?.(entryKey) : undefined;
			const label = def.label?.(k, groupRows) ?? k;
			out.push(makeGroupHeader(entryKey, level, label, groupRows, open));
			if (open === false) continue;
			if (level + 1 < defs.length) out.push(...build(groupRows, level + 1, path));
			else out.push(...draw(groupRows));
		}
		return out;
	};
	return build(rows, 0, []);
}

/**
 * Both inputs arrive as ACCESSORS, not values.
 *
 * Taking them by value captures whatever the first render had, and a caller
 * passing a `$derived` descriptor would silently keep the stale one — the same
 * reason `scope` is a getter on collections. Reactivity is the caller's, read
 * through the getter.
 */
export function createSurface<Src, R extends Row>(
	getDescriptor: () => SurfaceDescriptor<Src, R>,
	getBrowse: () => SurfaceBrowse,
	/**
	 * Which row is open, or null. Carried rather than computed — no pipeline step
	 * reads it — because it is the one piece of state THREE parts each need and
	 * were each being handed separately: the list highlights it, the split decides
	 * which pane a narrow screen shows, and the toolbar steps aside with the list.
	 * Three props for one fact is three chances to disagree.
	 */
	getSelected: () => string | null = () => null,
	/**
	 * List collapse, carried for the same reason `selected` is: TWO parts need
	 * one fact. `Split` decides whether the list pane renders, and `List`
	 * renders the control that flips it — and they are not in a parent/child
	 * relationship a prop could bridge, because the list arrives through a
	 * snippet declared in the APP. `undefined` means the surface has no
	 * collapse concept at all, and neither part draws anything.
	 */
	getCollapse: () => { collapsed: boolean; set: (next: boolean) => void } | undefined = () =>
		undefined,
	/** Which rows are open, for a surface whose rows hold more rows. */
	getExpansion: () => Expansion | undefined = () => undefined,
	/** The columns somebody chose. `set` missing: they cannot be chosen. */
	getChosen: () => { ids?: readonly string[]; set?: (ids: string[]) => void } = () => ({})
) {
	const descriptor = $derived(getDescriptor());
	const browse = $derived(getBrowse());
	const selected = $derived(getSelected());
	const collapse = $derived(getCollapse());
	const own = createExpansion();
	/** The groups that began closed and were opened. */
	const unfolded = createExpansion();
	const expansion = $derived(getExpansion() ?? own);
	const chosen = $derived(getChosen());
	/** Set by `Split`: the list and the record take turns, or stand side by side. */
	let beside = $state<boolean | undefined>(undefined);
	/** Set by `List`, for its header: how it is drawn, and how wide it is. */
	let form = $state<ListForm>('list');
	let width = $state<number | undefined>(undefined);

	const facets = $derived(descriptor.facets ?? []);
	const sorts = $derived(descriptor.sorts ?? []);
	const under = $derived(descriptor.under);
	const allColumns = $derived(descriptor.columns ?? []);
	const columns = $derived(shownColumns(allColumns, chosen.ids));

	/** Step 1 — records to rows. 1:1 for a CRUD surface, N:1 for a catalog. */
	const rows = $derived(descriptor.derive(descriptor.sources()));

	/**
	 * Rows by key, over ALL rows — deliberately pre-filter. The workbench's
	 * panes are projections by key that must survive a search emptying the
	 * list, and a tab's label must resolve while its row is filtered out.
	 * (The prototype re-derived rows for this; one derivation is the point.)
	 */
	const byKeyMap = $derived.by(() => {
		const map = new Map<string, R>();
		const add = (list: readonly R[]) => {
			for (const r of list) {
				map.set(r.key, r);
				const below = under?.(r);
				if (below) add(below);
			}
		};
		add(rows);
		return map;
	});

	/** Typed words in any order, without capitals and accents. */
	const words = $derived(
		fold(String(browse.values.q ?? ''))
			.split(/\s+/)
			.filter(Boolean)
	);
	/** A row's searched text, kept while the row lives. Every letter asks again. */
	const texts = $derived.by(() => {
		void descriptor;
		return new WeakMap<R, string>();
	});
	function holdsQuery(row: R): boolean {
		const searchIn = descriptor.searchIn;
		if (!words.length || !searchIn) return true;
		let text = texts.get(row);
		if (text === undefined) {
			text = fold(
				searchIn(row)
					.filter((v) => v != null)
					.join(' ')
			);
			texts.set(row, text);
		}
		return words.every((word) => text.includes(word));
	}

	/** Step 2 — free-text search, kept separate from filters because the
	 *  contextual counts below must be computed against a searched population.
	 *
	 *  `searchIn` is optional: a surface with nothing worth searching declares no
	 *  search function and gets no search field. That is the same neutral-absence
	 *  rule the facets follow — capability is declared by the descriptor, so the
	 *  header never has to be told what to hide. */
	const searched = $derived(!words.length || under ? rows : rows.filter(holdsQuery));

	function selectionOf(f: FacetDef<R>): string[] {
		const raw = browse.values[f.id];
		if (f.mode === 'many') return Array.isArray(raw) ? raw : [];
		const one = typeof raw === 'string' ? raw : '';
		return one ? [one] : [];
	}

	/**
	 * Absence is neutral: nothing selected means everything passes. That is what
	 * makes omitting `<Surface.Toolbar>` safe — with no UI to set a facet, the
	 * facet simply does not narrow, rather than silently excluding rows.
	 */
	function passes(f: FacetDef<R>, row: R): boolean {
		const picked = selectionOf(f);
		if (!picked.length) return true;
		return f.options.some((o) => picked.includes(o.value) && (!o.test || o.test(row)));
	}

	/** Whether a row fits by itself, whatever is under it. */
	const fits = (r: R, but?: FacetDef<R>, search = true) =>
		(!search || holdsQuery(r)) && facets.every((f) => f === but || passes(f, r));

	/** Steps 3 and 4 for rows that hold more rows. Null for the others. */
	const tree = $derived.by((): Node<R>[] | null => {
		if (!under) return null;
		const left = narrowed(rows, under, (r) => fits(r));
		return compare ? sorted(left, compare) : left;
	});

	/** Step 3 — filter. */
	const filtered = $derived(under ? [] : searched.filter((r) => facets.every((f) => passes(f, r))));

	// ── order ──────────────────────────────────────────────────────────────
	// One field in the address holds either: an order the descriptor names, or
	// columns, "-price,name".
	const sort = $derived<SortDef<R> | undefined>(sorts.find((s) => s.value === browse.values.sort));
	const byColumn = $derived(readSort(String(browse.values.sort ?? '')));
	const compare = $derived(sort?.compare ?? comparing(allColumns, byColumn) ?? sorts[0]?.compare);

	/** Step 4 — sort. Copied first; `Array.sort` mutates, and mutating a
	 *  `$derived` source is how you get an infinite loop. */
	const visible = $derived(
		tree ? tree.map((n) => n.row) : compare ? [...filtered].sort(compare) : filtered
	);

	const NONE: ReadonlyMap<string, Place> = new Map();

	/**
	 * Step 5 — group, and open what is open. Ungrouped flat surfaces get `visible`
	 * BACK — the same array, not a wrapped copy. `ListEntry<R>` is a union rather
	 * than a wrapper for exactly this: /stress republishes 1.5M rows per fill page,
	 * and a per-row allocation here would tax every flat list to pay for sections
	 * it doesn't have.
	 */
	const laid = $derived.by((): { entries: ListEntry<R>[]; places: ReadonlyMap<string, Place> } => {
		const defs = descriptor.groupBy;
		// What was searched for must be in sight.
		const isOpen = words.length ? undefined : unfolded.has;
		if (!tree) {
			return {
				entries: defs?.length ? groupRows(visible, defs, (rs) => rs, isOpen) : visible,
				places: NONE
			};
		}
		if (!defs?.length) {
			const { rows: entries, places } = drawn(tree, expansion.has);
			return { entries, places };
		}
		const nodes = new Map(tree.map((n) => [n.row.key, n]));
		const places = new Map<string, Place>();
		const draw = (rs: R[]) => {
			const part = drawn(
				rs.map((r) => nodes.get(r.key)!),
				expansion.has
			);
			for (const [key, place] of part.places) places.set(key, place);
			return part.rows;
		};
		const entries = groupRows(visible, defs, draw, isOpen);
		return { entries, places };
	});
	const entries = $derived(laid.entries);

	/**
	 * How many rows each option would leave — counted against search plus every
	 * OTHER facet, never against its own.
	 *
	 * Counting against the raw list is easier and lies: with a search active it
	 * can promise 37 and deliver 0. Excluding only the owning facet is what makes
	 * the number answer the question actually being asked — "what happens if I
	 * click this".
	 */
	function countAll(search: boolean) {
		const base = search ? searched : rows;
		const out: Record<string, Record<string, number>> = {};
		for (const f of facets) {
			if (under) {
				out[f.id] = Object.fromEntries(
					f.options.map((o) => [
						o.value,
						rows.filter((r) =>
							anyFits(r, under, (x) => fits(x, f, search) && (!o.test || o.test(x)))
						).length
					])
				);
				continue;
			}
			const left = base.filter((r) => facets.every((g) => g.id === f.id || passes(g, r)));
			out[f.id] = Object.fromEntries(
				f.options.map((o) => [o.value, o.test ? left.filter(o.test).length : left.length])
			);
		}
		return out;
	}
	const counts = $derived(countAll(true));
	/** For a filter found by typing its name: taking it empties the search, so the
	 *  typed letters must not count. Worked out only while somebody asks. */
	const unsearched = $derived(countAll(false));

	return {
		get rows() {
			return rows;
		},
		/** After search + filter + sort — the ROWS. Counts read this. */
		get visible() {
			return visible;
		},
		/** What a list renders: `visible` with section headers interleaved when
		 *  the descriptor groups, `visible` itself when it doesn't. */
		get entries() {
			return entries;
		},
		/**
		 * How many header levels sit above every row — the row indent, as a
		 * per-surface CONSTANT. Sections are uniform depth (unlike a tree), which
		 * is what lets rows indent past their headers without carrying any
		 * per-row depth and without wrapping the row objects.
		 */
		get groupDepth() {
			return descriptor.groupBy?.length ?? 0;
		},
		get counts() {
			return counts;
		},
		get unsearchedCounts() {
			return unsearched;
		},
		get facets() {
			return facets;
		},
		get sorts() {
			return sorts;
		},
		/** The named order in use. None while a column decides. */
		get activeSort() {
			return sort ?? (comparing(allColumns, byColumn) ? undefined : sorts[0]);
		},

		/** What the rows can be sorted by from a panel: the named orders, and the
		 *  columns where no heading is there to press. */
		get sortChoices(): { value: string; label: string }[] {
			const named = sorts.map(({ value, label }) => ({ value, label }));
			if (form === 'table') return named;
			return [
				...named,
				...columns
					.filter((c) => c.sort !== false && !sorts.some((o) => o.value === c.id))
					.map((c) => ({ value: c.id, label: c.label }))
			];
		},

		// ── columns ──────────────────────────────────────────────────────────
		/** All of them, shown or not. */
		get allColumns(): readonly Column<R>[] {
			return allColumns;
		},
		get columns(): readonly Column<R>[] {
			return columns;
		},
		/** Undefined where the columns are not the reader's to choose. */
		get choose() {
			const set = chosen.set;
			if (!set || allColumns.length < 2) return undefined;
			return (ids: string[]) => {
				set(ids);
				// Sorted by what nobody sees, a list looks broken.
				const keys = byColumn.filter((k) => ids.includes(k.id) || k.id === allColumns[0]?.id);
				if (!sort && keys.length < byColumn.length) browse.set('sort', writeSort(keys) as never);
			};
		},
		/** By which columns the rows are sorted, the first one first. */
		get sortKeys() {
			return byColumn.filter((k) => allColumns.some((c) => c.id === k.id));
		},
		sortBy(id: string, more = false) {
			browse.set('sort', writeSort(nextSort(this.sortKeys, id, more)) as never);
		},

		// ── rows under rows ──────────────────────────────────────────────────
		/** Whether any row can hold more, which keeps the room for the arrow. */
		get nested() {
			return !!under;
		},
		placeOf(key: string): Place | undefined {
			return laid.places.get(key);
		},
		toggle(key: string) {
			expansion.toggle(key);
		},

		// ── groups that fold ─────────────────────────────────────────────────
		toggleGroup(key: string) {
			unfolded.toggle(key);
		},
		/** Opens the groups a row is in, so that it can be shown. */
		reveal(key: string) {
			const row = byKeyMap.get(key);
			if (!row) return;
			const path: string[] = [];
			for (const def of descriptor.groupBy ?? []) {
				path.push(def.key(row));
				if (def.folded?.(path[path.length - 1])) unfolded.open(groupKey(path));
			}
		},

		/** The filters in use, one by one. A value nobody declared can be taken away too. */
		get picked(): { facet: FacetDef<R>; value: string; label: string }[] {
			return facets.flatMap((facet) =>
				selectionOf(facet).map((value) => ({
					facet,
					value,
					label: facet.options.find((o) => o.value === value)?.label ?? value
				}))
			);
		},
		/** Takes a value in, or out again. `andSearch` empties the search with it, in
		 *  one step back. */
		pick(facet: FacetDef<R>, value: string, andSearch = false) {
			const now = selectionOf(facet);
			const on = now.includes(value);
			const next =
				facet.mode === 'one'
					? on
						? ''
						: value
					: on
						? now.filter((v) => v !== value)
						: [...now, value];
			const change = andSearch ? { [facet.id]: next, q: '' } : { [facet.id]: next };
			if (browse.setMany) browse.setMany(change as never);
			else for (const [k, v] of Object.entries(change)) browse.set(k, v as never);
		},

		get form() {
			return form;
		},
		get width() {
			return width;
		},
		setLayout(next: ListForm, wide: number | undefined) {
			form = next;
			width = wide;
		},

		/** Whether list and record stand side by side. Undefined without a `Split`. */
		get beside() {
			return beside;
		},
		setBeside(next: boolean | undefined) {
			beside = next;
		},
		get query() {
			return String(browse.values.q ?? '');
		},
		/** Whether the descriptor gave us anything to search. Drives the field. */
		get searchable() {
			return !!descriptor.searchIn;
		},
		/**
		 * Whether the user has narrowed the list at all — the condition under which
		 * a result count is worth its vertical space. Unnarrowed, "34 results" only
		 * restates the list; narrowed, it answers the question just asked.
		 */
		get narrowing() {
			return words.length > 0 || browse.activeCount > 0;
		},
		get selected() {
			return selected;
		},
		/** `undefined` when the surface does not collapse — the parts test this
		 *  rather than a flag, so absence stays neutral. */
		get collapse() {
			return collapse;
		},
		/** A row by its key, from ALL rows (pre-filter) — see `byKeyMap`. */
		byKey(key: string): R | undefined {
			return byKeyMap.get(key);
		},
		get total() {
			return rows.length;
		},
		get shown() {
			return visible.length;
		},
		selectionOf,
		get browse() {
			return browse;
		}
	};
}

export type Surface<Src, R extends Row> = ReturnType<typeof createSurface<Src, R>>;
