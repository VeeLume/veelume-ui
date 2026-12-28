/**
 * What is open over the page, and who answers the way back.
 *
 * On a phone "back" means the thing in front: it closes a dialog, a menu or a list,
 * and only then leaves the page. Pure, so it is tested; `backCloses` in
 * `back.svelte.ts` is what a component uses.
 */

/** The part of SvelteKit's navigation this needs. */
type Way = { type: string; willUnload?: boolean; cancel: () => void };

/** In the order they opened, so the last one is in front. */
const open: { close: () => void }[] = [];
/** Every open part and every form is told of the same way back; one answers it. */
const answered = new WeakSet<Way>();

/** Says that something opened. Call what it returns once that is gone. */
export function opened(close: () => void): () => void {
	const part = { close };
	open.push(part);
	return () => {
		const at = open.indexOf(part);
		if (at >= 0) open.splice(at, 1);
	};
}

/**
 * Whether the way back only closes something. It then stays on the page, also where
 * the part refuses to close, as a dialog does while it is working.
 */
export function takesBack(nav: Way): boolean {
	if (answered.has(nav)) return true;
	const front = open.at(-1);
	if (!front || nav.type !== 'popstate' || nav.willUnload) return false;
	answered.add(nav);
	nav.cancel();
	front.close();
	return true;
}
