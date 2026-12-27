/**
 * Asking for the menu of a thing: the other mouse button, the Menu key or
 * Shift+F10, or a finger that stays. Internal.
 */

export type MenuPress = { x: number; y: number; target: HTMLElement };

/** A finger resting this long asks for the menu. */
const LONG = 500;
/** Moving further than this is scrolling. */
const STILL = 10;

/** `open` says whether there is a menu for what was pressed. If not, the browser's
 *  own comes. */
export function menuPress(open: (at: MenuPress) => boolean) {
	return (node: HTMLElement) => {
		let byKey = false;
		let timer: ReturnType<typeof setTimeout> | undefined;
		let from = { x: 0, y: 0 };

		/** Text being written or selected keeps the browser's menu, with Copy in it. */
		const isText = (target: HTMLElement) =>
			!!target.closest('input, textarea, [contenteditable]') || getSelection()?.type === 'Range';

		const onkey = (e: KeyboardEvent) => {
			byKey = e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey);
		};
		const onmenu = (e: MouseEvent) => {
			clearTimeout(timer);
			const target = e.target as HTMLElement;
			if (e.shiftKey && !byKey) return;
			if (e.defaultPrevented || (!byKey && isText(target))) return;
			const box = target.getBoundingClientRect();
			const at = byKey
				? { x: box.left + 24, y: Math.min(box.bottom, innerHeight) }
				: { x: e.clientX, y: e.clientY };
			byKey = false;
			if (open({ ...at, target })) e.preventDefault();
		};
		// Safari on a phone knows no such event, so the finger is timed.
		const ondown = (e: PointerEvent) => {
			byKey = false;
			clearTimeout(timer);
			if (e.pointerType !== 'touch') return;
			from = { x: e.clientX, y: e.clientY };
			const target = e.target as HTMLElement;
			timer = setTimeout(() => {
				if (isText(target) || !open({ ...from, target })) return;
				// Lifting the finger is not a press on what is under it.
				const swallow = (c: Event) => (c.preventDefault(), c.stopPropagation());
				window.addEventListener('click', swallow, { capture: true, once: true });
				window.addEventListener(
					'pointerdown',
					() => window.removeEventListener('click', swallow, { capture: true }),
					{ capture: true, once: true }
				);
			}, LONG);
		};
		const onmove = (e: PointerEvent) => {
			if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > STILL) clearTimeout(timer);
		};
		const stop = () => clearTimeout(timer);

		const listening = new AbortController();
		const { signal } = listening;
		node.addEventListener('keydown', onkey, { signal, capture: true });
		node.addEventListener('contextmenu', onmenu, { signal });
		node.addEventListener('pointerdown', ondown, { signal });
		node.addEventListener('pointermove', onmove, { signal });
		node.addEventListener('pointerup', stop, { signal });
		node.addEventListener('pointercancel', stop, { signal });
		return () => {
			stop();
			listening.abort();
		};
	};
}
