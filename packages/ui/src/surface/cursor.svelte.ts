/**
 * The keyboard in a list. The whole list is one stop for Tab: the row the focus was
 * on last, or the open one. From there the arrow keys go through the rows, Home and
 * End to the ends, letters to a name.
 *
 * A row is what carries `data-key`; what takes the focus in it carries `data-open`.
 * Of a long list only the rows in view exist, so a row is brought into view first
 * and focused once it is there.
 */
import { tick } from 'svelte';
import { nextRow, rowNamed, type Lines } from './rowKeys.js';

/** Letters typed closer together than this are one word. */
const WORD = 700;
/** The record beside the list follows once the keys rest, so holding one down does
 *  not load every record on the way. */
const REST = 150;

/** What in a row can be reached with the right arrow. */
const INNER = 'a[href], button:not(:disabled)';

export type CursorIO = {
	lines: () => Lines;
	rows: () => readonly { key: string; title: string }[];
	/** Those that exist right now, the first of them being the stop when neither the
	 *  last one nor the open one does. */
	rendered: () => Lines;
	open: () => string | null | undefined;
	element: () => HTMLElement | null;
	scrollTo: (line: number) => void;
	/** Shows the record of this row beside the list, where there is one. */
	follow: (key: string) => void;
};

export function createCursor(io: CursorIO) {
	let last = $state.raw<string | null>(null);
	/** Where it stood, for when it is gone. */
	let index = -1;
	const stop = $derived.by(() => {
		const here = new Set(io.rendered().flat());
		const open = io.open();
		if (last !== null && here.has(last)) return last;
		if (open != null && here.has(open)) return open;
		return here.values().next().value ?? null;
	});

	let typed = '';
	let word: ReturnType<typeof setTimeout> | undefined;
	let rest: ReturnType<typeof setTimeout> | undefined;

	const rowOf = (key: string) =>
		io.element()?.querySelector<HTMLElement>(`[data-key="${CSS.escape(key)}"]`) ?? null;
	const openerOf = (row: HTMLElement) =>
		row.querySelector<HTMLElement>('[data-open]') ??
		(row.matches('[data-open]') ? row : row.querySelector<HTMLElement>(INNER));

	/** Tries again while the row is still on its way into the page. A hidden window
	 *  draws no frames, so a timer runs beside it. */
	function focus(key: string, tries = 20) {
		const row = rowOf(key);
		const target = row && openerOf(row);
		if (target) return target.focus({ preventScroll: true });
		if (tries) setTimeout(() => last === key && focus(key, tries - 1), 16);
	}

	function go(key: string) {
		last = key;
		index = io.lines().flat().indexOf(key);
		io.scrollTo(io.lines().findIndex((l) => l.includes(key)));
		void tick().then(() => focus(key));
		clearTimeout(rest);
		rest = setTimeout(() => io.follow(key), REST);
	}

	return {
		/** The row Tab comes to. */
		get stop() {
			return stop;
		},
		keyAt: (target: EventTarget | null) =>
			target instanceof Element
				? (target.closest<HTMLElement>('[data-key]')?.dataset.key ?? null)
				: null,
		focus,
		go,
		/** The focus came to something in a row. */
		entered(key: string | null) {
			if (key === null) return;
			last = key;
			index = io.lines().flat().indexOf(key);
		},
		/** The rows are others now. When the one with the focus is gone, as after deleting
		 *  it, the next one has it. Not while something else has it: a question that is
		 *  still open is waited for. */
		changed() {
			const keys = io.lines().flat();
			if (last === null || index < 0) return;
			if (keys.includes(last)) {
				index = keys.indexOf(last);
				return;
			}
			const next = keys[Math.min(index, keys.length - 1)];
			index = -1;
			if (next === undefined) return;
			const take = (tries: number) => {
				if (document.querySelector('[aria-modal="true"]')) {
					if (tries) setTimeout(() => take(tries - 1), 50);
				} else if (document.activeElement === document.body) {
					last = next;
					focus(next);
				}
			};
			// Later than what puts the focus back where a menu was opened.
			setTimeout(() => take(40), 30);
		},
		left() {
			clearTimeout(rest);
		},
		/** Whether the key was one of the list's. */
		press(e: KeyboardEvent, key: string): boolean {
			const target = e.target as HTMLElement;
			const row = rowOf(key);
			if (!row) return false;
			const inner = [...row.querySelectorAll<HTMLElement>(INNER)].filter(
				(el) => !el.matches('[data-open]')
			);
			const at = inner.indexOf(target);

			if (
				(e.key === 'ArrowRight' || e.key === 'ArrowLeft') &&
				!io.lines().some((l) => l.length > 1)
			) {
				// Along what else can be pressed in the row, and back to it.
				const to = at + (e.key === 'ArrowRight' ? 1 : -1);
				if (to < -1 || (at < 0 && to < 0)) return false;
				const next = to < 0 ? openerOf(row) : inner[to];
				next?.focus();
				return !!next;
			}
			const next = nextRow(io.lines(), key, e.key);
			if (next !== null) {
				if (next !== key) go(next);
				return true;
			}
			if (e.key.length !== 1 || (e.key === ' ' && !typed)) return false;
			clearTimeout(word);
			word = setTimeout(() => (typed = ''), WORD);
			typed += e.key;
			const named = rowNamed(io.rows(), key, typed);
			if (named !== null && named !== key) go(named);
			return true;
		}
	};
}
