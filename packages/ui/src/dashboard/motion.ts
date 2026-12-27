/**
 * How a card gets from one place to another. It is moved, never scaled: a card whose
 * size changes is laid out anew at every step, so its text and lines keep their shape.
 *
 * It is drawn towards its place as by a spring, and keeps its speed when that place
 * changes on the way. A transition would start again from a standstill each time.
 */
export type Box = { x: number; y: number; w: number; h: number };

/** Where something is in the grid, as it is seen right now, also on its way. */
export function boxIn(grid: HTMLElement, el: Element): Box {
	const g = grid.getBoundingClientRect();
	const r = el.getBoundingClientRect();
	return { x: r.left - g.left, y: r.top - g.top, w: r.width, h: r.height };
}

/**
 * The style that draws a card at `at` while its place is `cell`. The margins make up
 * for the difference, so the row it is in keeps its height whatever the card does.
 */
export function drawnAt(at: Box, cell: Box) {
	return {
		transform: `translate(${at.x - cell.x}px, ${at.y - cell.y}px)`,
		width: `${at.w}px`,
		height: `${at.h}px`,
		marginRight: `${cell.w - at.w}px`,
		marginBottom: `${cell.h - at.h}px`
	};
}

/** One number on its way. */
export type Moving = { at: number; speed: number };

/** How hard it is drawn, per second. A third of a second covers nearly all of a way. */
const PULL = 15;

/** Where it is `dt` seconds later. It never shoots past its place from a standstill, and
 *  the result does not depend on how the time is cut into frames. */
export function drawn({ at, speed }: Moving, to: number, dt: number): Moving {
	const off = at - to;
	const push = speed + PULL * off;
	const left = Math.exp(-PULL * dt);
	return { at: to + (off + push * dt) * left, speed: (speed - PULL * push * dt) * left };
}

const SIDES = ['x', 'y', 'w', 'h'] as const;
type Way = { card: HTMLElement; to: Box; now: Record<keyof Box, Moving> };

export function createMotion() {
	const ways = new Map<string, Way>();
	let frame = 0;
	let last = 0;

	const boxOf = ({ now }: Way): Box => ({ x: now.x.at, y: now.y.at, w: now.w.at, h: now.h.at });
	const draw = (way: Way) => Object.assign(way.card.style, drawnAt(boxOf(way), way.to));

	function step(time: number) {
		// After a pause, as in a hidden window, it goes on and does not leap.
		const dt = Math.min(0.05, Math.max(0, time - last) / 1000);
		last = time;
		for (const [key, way] of ways) {
			for (const side of SIDES) way.now[side] = drawn(way.now[side], way.to[side], dt);
			const there = SIDES.every(
				(s) => Math.abs(way.now[s].at - way.to[s]) < 0.4 && Math.abs(way.now[s].speed) < 12
			);
			if (there) stop(key);
			else draw(way);
		}
		frame = ways.size ? requestAnimationFrame(step) : 0;
	}

	/** Takes a card out of the movement, at rest in its place. */
	function stop(key: string) {
		ways.get(key)?.card.removeAttribute('style');
		ways.delete(key);
	}

	return {
		stop,
		/** Lets every card stand in its place, so that the places can be measured. */
		rest() {
			for (const { card } of ways.values()) card.removeAttribute('style');
		},
		/** From where it was seen to its place. One already on its way keeps its speed. */
		send(key: string, card: HTMLElement, from: Box, to: Box) {
			const before = ways.get(key);
			const far = SIDES.some((s) => Math.abs(from[s] - to[s]) >= 0.5);
			if (!before && !far) return;
			const still = (at: number): Moving => ({ at, speed: 0 });
			const now = before?.now ?? {
				x: still(from.x),
				y: still(from.y),
				w: still(from.w),
				h: still(from.h)
			};
			const way = { card, to, now };
			ways.set(key, way);
			draw(way);
			if (frame) return;
			last = performance.now();
			frame = requestAnimationFrame(step);
		},
		end() {
			cancelAnimationFrame(frame);
			frame = 0;
			for (const key of [...ways.keys()]) stop(key);
		}
	};
}
