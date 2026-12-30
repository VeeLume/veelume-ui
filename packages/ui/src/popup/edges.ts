/** To the edge of what can be seen. */
const EDGE = 8;

/**
 * How far something that opens from a control stays from each edge of the window, so
 * that it never lies under a phone's status bar or its gesture handle.
 */
export function edges(): { top: number; right: number; bottom: number; left: number } {
	const style = getComputedStyle(document.documentElement);
	const covered = (name: string) => parseFloat(style.getPropertyValue(name)) || 0;
	return {
		top: EDGE + covered('--safe-top'),
		right: EDGE,
		bottom: EDGE + covered('--safe-bottom'),
		left: EDGE
	};
}
