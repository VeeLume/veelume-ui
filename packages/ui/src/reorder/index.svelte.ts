/**
 * A list whose rows the user puts in order: by the handle with mouse or finger,
 * with the arrow keys on that handle, or from the menu it opens when it is pressed
 * and not dragged.
 *
 * The new order shows at once and is stored behind it. Several presses of a key
 * are one move, stored after a pause or when the handle is left. A move that
 * could not be stored goes back and says so at its row.
 *
 * The rows are found by `data-reorder` inside `element`, one per row.
 */
import { tick } from 'svelte';
import type { Action } from '../actions/types.js';
import type { KitError } from '../collection/types.js';
import type { LabelBag } from '../context/labels.js';
import { asKitError } from '../state/types.js';
import { inOrder, moved, placeOf, roomFor, type RowHandle } from './types.js';
import { scrollToElement } from '../scroll/index.js';
import { followPointer } from './drag.js';

/** After the last press of an arrow key. */
const PAUSE = 700;
export type ReorderIO<T> = {
	rows: () => readonly T[];
	key: (row: T) => string;
	/** Stores the row at its new place, counted in the finished order. */
	move: (row: T, to: number) => Promise<unknown> | void;
	element: () => HTMLElement | null;
	labels: () => LabelBag;
	/** Told to a reader who cannot see the row move. */
	onplaced?: (row: T, place: number, count: number) => void;
};

export function createReorder<T>(io: ReorderIO<T>) {
	const signature = (rows: readonly T[]) => rows.map(io.key).join('\n');

	/** The user's order, laid over the rows until the app's own shows it. */
	let order = $state.raw<string[] | null>(null);
	/** The app's order when the first of these moves began. */
	let base = '';
	let storing = $state(0);
	let waiting = $state.raw<string | null>(null);
	let failed = $state.raw<{ key: string; error: KitError } | null>(null);
	let drag = $state.raw<{
		key: string;
		from: number;
		to: number;
		by: number;
		heights: number[];
	} | null>(null);

	const shown = $derived.by((): readonly T[] => {
		const rows = io.rows();
		if (!order) return rows;
		const open = storing > 0 || waiting !== null;
		return open || signature(rows) === base ? inOrder(rows, order, io.key) : rows;
	});

	let queue: Promise<unknown> = Promise.resolve();
	let timer: ReturnType<typeof setTimeout> | undefined;
	let refocusing = false;

	function place(key: string, to: number) {
		const keys = shown.map(io.key);
		const from = keys.indexOf(key);
		if (from < 0 || to < 0 || to >= keys.length || from === to) return false;
		if (waiting !== null && waiting !== key) store();
		if (!storing && waiting === null) base = signature(io.rows());
		failed = null;
		order = moved(keys, from, to);
		waiting = key;
		const row = shown[to];
		if (row) io.onplaced?.(row, to + 1, keys.length);
		return true;
	}

	function store() {
		clearTimeout(timer);
		const key = waiting;
		if (key === null) return;
		const to = shown.findIndex((r) => io.key(r) === key);
		const row = shown[to];
		waiting = null;
		if (!row) return;
		storing++;
		queue = queue.then(async () => {
			try {
				await io.move(row, to);
			} catch (error) {
				order = null;
				failed = { key, error: asKitError(error) };
			} finally {
				storing--;
			}
		});
	}

	function start(e: PointerEvent, key: string) {
		if (e.button !== 0 || drag) return;
		const list = io.element();
		const handle = e.currentTarget as HTMLElement;
		const from = shown.findIndex((r) => io.key(r) === key);
		if (!list || from < 0) return;
		// No text gets selected on the way, but the row being edited is still left.
		e.preventDefault();
		handle.focus({ preventScroll: true });
		store();

		const heights = [...list.querySelectorAll<HTMLElement>('[data-reorder]')].map(
			(el) => el.getBoundingClientRect().height
		);
		if (heights.length !== shown.length) return;
		const grabbed = e.clientY - list.getBoundingClientRect().top;
		drag = { key, from, to: from, by: 0, heights };

		followPointer(e, list, {
			// Against the list and not the window, which may scroll meanwhile.
			onmove: (_, y) => {
				if (!drag) return;
				const by = y - list.getBoundingClientRect().top - grabbed;
				drag = { ...drag, by, to: placeOf(heights, from, by) };
			},
			onend: (keep) => {
				const at = drag;
				drag = null;
				if (!keep || !at || !place(key, at.to)) return;
				store();
				void hold(handle);
			}
		});
	}

	/** One place up or down, by its handle or from the row itself. */
	async function nudge(by: number, key: string, focused: HTMLElement) {
		if (drag || !place(key, shown.findIndex((r) => io.key(r) === key) + by)) return;
		clearTimeout(timer);
		timer = setTimeout(store, PAUSE);
		await hold(focused);
		scrollToElement(focused, { move: 'jump' });
	}

	async function press(e: KeyboardEvent, key: string) {
		const by = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
		if (!by || drag) return;
		e.preventDefault();
		await nudge(by, key, e.currentTarget as HTMLElement);
	}

	/** From the menu of its handle: stored at once, since nothing follows. */
	async function send(key: string, to: number) {
		if (drag || !place(key, to)) return;
		store();
		await tick();
		const row = io.element()?.querySelectorAll<HTMLElement>('[data-reorder]')[to];
		if (row) scrollToElement(row, { move: 'jump' });
	}

	/** The row moves in the page, and an element that is moved loses the focus. */
	async function hold(handle: HTMLElement) {
		refocusing = true;
		await tick();
		handle.focus({ preventScroll: true });
		refocusing = false;
	}

	return {
		/** The rows as they are to be shown. */
		get rows() {
			return shown;
		},
		/** The row whose move could not be stored, until the next move. */
		get failed() {
			return failed;
		},
		/** What a row's place looks like while one is dragged. */
		look(row: T, i: number): { held: boolean; by: number } | null {
			if (!drag) return null;
			const held = drag.key === io.key(row);
			const room = roomFor(i, drag.from, drag.to, drag.heights[drag.from] ?? 0);
			return { held, by: held ? drag.by : room };
		},
		nudge,
		/** Stores a move by keys at once instead of after a pause. */
		settle: () => {
			if (!refocusing) store();
		},
		/** For the handle of a row. */
		handle(row: T): RowHandle {
			const key = io.key(row);
			return {
				places: () => {
					const from = shown.findIndex((r) => io.key(r) === key);
					const last = shown.length - 1;
					const to = (label: string, at: number): Action => ({
						label,
						disabled: at < 0 || at > last || at === from,
						onclick: () => void send(key, at)
					});
					const words = io.labels();
					return [
						to(words.moveUp(), from - 1),
						to(words.moveDown(), from + 1),
						to(words.moveFirst(), 0),
						to(words.moveLast(), last)
					];
				},
				onpointerdown: (e: PointerEvent) => start(e, key),
				onkeydown: (e: KeyboardEvent) => void press(e, key),
				onblur: () => {
					if (!refocusing) store();
				}
			};
		}
	};
}
