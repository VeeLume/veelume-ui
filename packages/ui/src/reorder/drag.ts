/**
 * Following a pointer that holds something, until it is let go. Near the edge of a
 * scrolling area that area scrolls, and Escape ends it without a change. Internal:
 * the rows of a list and the cards of a dashboard.
 */

/** This close to the edge of a scrolling area, dragging scrolls it. */
const EDGE = 40;

export function followPointer(
	e: PointerEvent,
	inside: HTMLElement,
	{
		onmove,
		onend
	}: {
		/** Also called when the area scrolled under a resting pointer. */
		onmove: (x: number, y: number) => void;
		onend: (keep: boolean) => void;
	}
): void {
	const area = scrollerOf(inside);
	const stop = new AbortController();
	const { signal } = stop;
	let { clientX: x, clientY: y } = e;
	let frame = 0;

	const scroll = () => {
		if (area) {
			const box = area.getBoundingClientRect();
			const step = y < box.top + EDGE ? -8 : y > box.bottom - EDGE ? 8 : 0;
			const was = area.scrollTop;
			if (step) area.scrollTop += step;
			if (area.scrollTop !== was) onmove(x, y);
		}
		frame = requestAnimationFrame(scroll);
	};
	const end = (keep: boolean) => {
		cancelAnimationFrame(frame);
		stop.abort();
		onend(keep);
	};
	const mine = (then: (p: PointerEvent) => void) => (p: PointerEvent) => {
		if (p.pointerId === e.pointerId) then(p);
	};
	const move = mine((p) => onmove((x = p.clientX), (y = p.clientY)));
	window.addEventListener('pointermove', move, { signal });
	const up = mine(() => end(true));
	window.addEventListener('pointerup', up, { signal });
	const lost = mine(() => end(false));
	window.addEventListener('pointercancel', lost, { signal });
	const press = (k: KeyboardEvent) => {
		if (k.key !== 'Escape') return;
		k.preventDefault();
		k.stopImmediatePropagation();
		end(false);
	};
	window.addEventListener('keydown', press, { signal, capture: true });
	frame = requestAnimationFrame(scroll);
}

function scrollerOf(el: HTMLElement): HTMLElement | null {
	for (let at: HTMLElement | null = el; at; at = at.parentElement) {
		if (at.scrollHeight <= at.clientHeight) continue;
		if (/auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
	}
	return null;
}
