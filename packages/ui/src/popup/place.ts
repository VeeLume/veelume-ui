/**
 * Where something opened from a control stands: under it with a small gap, on its
 * start edge. Above it only when it fits only there, and on its end edge when the
 * start leaves no room. It stays there while the page moves.
 */
import {
	autoUpdate,
	computePosition,
	flip,
	offset,
	shift,
	size,
	type ReferenceElement
} from '@floating-ui/dom';

export type Side = 'top' | 'bottom' | 'left' | 'right';
export type Align = 'start' | 'center' | 'end';

/** To the edge of the window. */
const EDGE = 8;

/** Returns what ends it. */
export function place(
	anchor: ReferenceElement,
	panel: HTMLElement,
	{
		side = 'bottom',
		align = 'start',
		gap = 4,
		onplaced
	}: { side?: Side; align?: Align; gap?: number; onplaced?: () => void } = {}
): () => void {
	return autoUpdate(anchor, panel, () => {
		void computePosition(anchor, panel, {
			placement: align === 'center' ? side : `${side}-${align}`,
			strategy: 'fixed',
			middleware: [
				offset(gap),
				flip({ padding: EDGE }),
				// Only where neither edge has room, as on a phone.
				shift({ padding: EDGE }),
				// After flip, so the cap is the room on the side it landed on.
				size({
					padding: EDGE,
					apply: ({ availableHeight }) => {
						panel.style.maxHeight = `${Math.max(0, Math.floor(availableHeight))}px`;
					}
				})
			]
		}).then(({ x, y }) => {
			panel.style.left = `${x}px`;
			panel.style.top = `${y}px`;
			onplaced?.();
		});
	});
}
