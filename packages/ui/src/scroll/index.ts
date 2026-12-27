/**
 * Scrolling to something, smoothly or at once: one way for everything that scrolls.
 *
 * `scrollToElement` brings something into view wherever it is. `createScroller` is for
 * whoever holds the box rather than what is in it: every part of the kit that scrolls
 * takes one as `scroll`, and `{@attach scroll.connect}` makes one of any other box.
 *
 * Smooth is for a view that moves because of something done elsewhere, so the eye can
 * follow. At once is for a view that opens, and for keys that are held down. Whoever
 * asked for less motion always gets the second.
 */
import { access } from '../access/index.svelte.js';

export type ScrollHow = {
	/** `nearest` moves as little as it takes, and not at all when it is in view. */
	align?: 'nearest' | 'start' | 'center' | 'end';
	move?: 'smooth' | 'jump';
};

export type Scroller = {
	/**
	 * To a row by its key, to an element by its id, or to an element itself. False when
	 * it is not there, as while its row is still loading.
	 */
	to: (target: string | Element, how?: ScrollHow) => boolean;
	toStart: (how?: Pick<ScrollHow, 'move'>) => void;
	toEnd: (how?: Pick<ScrollHow, 'move'>) => void;
	/** Attach it to the box that scrolls. A list that draws only what is in view finds
	 *  its rows itself. */
	connect: (box: HTMLElement, find?: (key: string, how: ScrollHow) => boolean) => () => void;
};

/** Where a box has to stand so that a stretch of its content is in view; `null` when
 *  it already is. */
export function goalOf(
	at: number,
	view: number,
	start: number,
	length: number,
	align: ScrollHow['align'] = 'nearest'
): number | null {
	if (align === 'start') return start;
	if (align === 'end') return start + length - view;
	if (align === 'center') return start - (view - length) / 2;
	const end = start + length;
	const above = start < at - 0.5;
	const below = end > at + view + 0.5;
	// In view, or longer than it and over both edges: there is nothing better to show.
	if (above === below) return null;
	return above !== length > view ? start : end - view;
}

const DURATION = 260;
const eased = (t: number) => 1 - (1 - t) ** 3;

type Spot = { top?: number; left?: number };

/** What each box is busy with: a newer move takes over from an older one. */
const moving = new WeakMap<HTMLElement, () => void>();

/** A hidden window draws no frames, so a timer runs beside each. */
export function nextFrame(run: () => void) {
	let done = false;
	const once = () => {
		if (done) return;
		done = true;
		run();
	};
	requestAnimationFrame(once);
	setTimeout(once, 40);
}

const still = () => document.hidden || access.still;

/**
 * Moves a box to where `goal` says, which is asked again on the way: the rows of a long
 * list are measured only once they are drawn. It ends as soon as someone scrolls.
 */
export function moveBox(
	box: HTMLElement,
	goal: () => Spot,
	move: ScrollHow['move'] = 'jump',
	moved?: () => void
): void {
	moving.get(box)?.();
	let over = false;
	const stop = () => {
		over = true;
		if (moving.get(box) === stop) moving.delete(box);
		for (const on of ['wheel', 'touchmove', 'pointerdown']) box.removeEventListener(on, stop);
	};
	for (const on of ['wheel', 'touchmove', 'pointerdown']) {
		box.addEventListener(on, stop, { passive: true });
	}
	moving.set(box, stop);

	const put = ({ top, left }: Spot) => {
		if (top !== undefined) box.scrollTop = top;
		if (left !== undefined) box.scrollLeft = left;
		moved?.();
	};

	/** Aims again until it is there, since each step may show rows of another height
	 *  than was guessed. */
	let passes = 0;
	const settle = () => {
		if (over) return;
		const to = goal();
		const off =
			Math.abs((to.top ?? box.scrollTop) - box.scrollTop) >= 1 ||
			Math.abs((to.left ?? box.scrollLeft) - box.scrollLeft) >= 1;
		if (!off || !box.isConnected) return stop();
		put(to);
		passes += 1;
		if (passes < 8) nextFrame(settle);
		else stop();
	};

	if (move === 'jump' || still()) return settle();

	const first = goal();
	// Across a long way only the last stretch is seen moving: the rest would be a blur.
	const near = (to: number | undefined, at: number, view: number) =>
		to === undefined ? at : to - Math.min(view, Math.max(-view, to - at));
	const from = {
		top: near(first.top, box.scrollTop, box.clientHeight),
		left: near(first.left, box.scrollLeft, box.clientWidth)
	};
	const began = performance.now();
	const step = () => {
		if (over) return;
		const share = eased(Math.min(1, (performance.now() - began) / DURATION));
		if (share >= 1 || !box.isConnected) return settle();
		const to = goal();
		put({
			top: to.top === undefined ? undefined : from.top + (to.top - from.top) * share,
			left: to.left === undefined ? undefined : from.left + (to.left - from.left) * share
		});
		nextFrame(step);
	};
	step();
}

const px = (length: string) => parseFloat(length) || 0;

/** The part of the box that shows, without what stands over its edges
 *  (`scroll-padding`). */
function viewOf(box: HTMLElement) {
	const r = box.getBoundingClientRect();
	const s = getComputedStyle(box);
	const top = r.top + box.clientTop + px(s.scrollPaddingTop);
	const left = r.left + box.clientLeft + px(s.scrollPaddingLeft);
	return {
		top,
		left,
		height: box.clientHeight - px(s.scrollPaddingTop) - px(s.scrollPaddingBottom),
		width: box.clientWidth - px(s.scrollPaddingLeft) - px(s.scrollPaddingRight)
	};
}

const scrolls = (overflow: string) => overflow === 'auto' || overflow === 'scroll';

/**
 * Brings an element into view, or several at once. Every box around it moves if it has
 * to; with `within` only that one does, and the page around it stays.
 */
export function scrollToElement(
	target: Element | readonly Element[],
	{ align = 'nearest', move = 'smooth', within }: ScrollHow & { within?: HTMLElement } = {}
): void {
	const all = [target].flat() as Element[];
	if (!all.length) return;
	const rects = all.map((el) => el.getBoundingClientRect());
	const rect = {
		top: Math.min(...rects.map((r) => r.top)),
		bottom: Math.max(...rects.map((r) => r.bottom)),
		left: Math.min(...rects.map((r) => r.left)),
		right: Math.max(...rects.map((r) => r.right))
	};
	for (let el: Element | null = all[0]; el; el = el.parentElement) {
		const box = el.parentElement;
		// What is fixed does not move with the page behind it.
		if (!box || getComputedStyle(el).position === 'fixed') return;
		if (within && box !== within) continue;
		const { overflowX, overflowY } = getComputedStyle(box);
		const page = box === document.documentElement;
		const spot: Spot = {};
		const view = viewOf(box);
		const place = (
			at: number,
			size: number,
			start: number,
			length: number,
			most: number,
			how: ScrollHow['align']
		) => {
			const to = goalOf(at, size, start, length, how);
			return to === null ? undefined : Math.min(most, Math.max(0, to));
		};
		const upright = box.scrollHeight > box.clientHeight && (page || scrolls(overflowY));
		const sideways = box.scrollWidth > box.clientWidth && (page || scrolls(overflowX));
		if (upright) {
			const start = box.scrollTop + rect.top - (page ? 0 : view.top);
			const most = box.scrollHeight - box.clientHeight;
			spot.top = place(box.scrollTop, view.height, start, rect.bottom - rect.top, most, align);
		}
		if (sideways) {
			const start = box.scrollLeft + rect.left - (page ? 0 : view.left);
			const most = box.scrollWidth - box.clientWidth;
			// Down a page of text nobody wants to be moved sideways as well.
			const how = upright ? 'nearest' : align;
			spot.left = place(box.scrollLeft, view.width, start, rect.right - rect.left, most, how);
		}
		// Where it will be once this box has moved, for the boxes around it.
		const down = spot.top === undefined ? 0 : box.scrollTop - spot.top;
		const along = spot.left === undefined ? 0 : box.scrollLeft - spot.left;
		rect.top += down;
		rect.bottom += down;
		rect.left += along;
		rect.right += along;
		if (down || along) moveBox(box, () => spot, move);
		if (within) return;
	}
}

/** A handle on a box that scrolls, to pass to a part as `scroll`. */
export function createScroller(): Scroller {
	let box: HTMLElement | null = null;
	let find: ((key: string, how: ScrollHow) => boolean) | undefined;

	return {
		to(target, how = {}) {
			if (!box) return false;
			if (typeof target === 'string' && find?.(target, { move: 'smooth', ...how })) return true;
			const name = typeof target === 'string' ? CSS.escape(target) : '';
			const el =
				typeof target === 'string'
					? (box.querySelector(`[data-key="${name}"]`) ?? box.querySelector(`#${name}`))
					: target;
			if (!el || !box.contains(el)) return false;
			scrollToElement(el, { ...how, within: box });
			return true;
		},
		toStart({ move = 'smooth' } = {}) {
			if (box) moveBox(box, () => ({ top: 0, left: 0 }), move);
		},
		toEnd({ move = 'smooth' } = {}) {
			const at = box;
			if (at) moveBox(at, () => ({ top: at.scrollHeight - at.clientHeight }), move);
		},
		connect(node, finder) {
			box = node;
			find = finder;
			return () => {
				if (box !== node) return;
				box = null;
				find = undefined;
			};
		}
	};
}
