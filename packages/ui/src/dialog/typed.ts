/**
 * Notes that something was typed or picked inside a dialog, so a press beside it no
 * longer closes it. Looking for something is not typing. Internal.
 */
export function createTyped() {
	let typed = false;
	return {
		/** While it is open. */
		watch(node: HTMLElement) {
			typed = false;
			const note = (e: Event) => {
				if (!(e.target as Element).matches('[type="search"]')) typed = true;
			};
			node.addEventListener('input', note);
			node.addEventListener('change', note);
			return () => {
				node.removeEventListener('input', note);
				node.removeEventListener('change', note);
			};
		},
		outside(e: Event) {
			if (typed) e.preventDefault();
		}
	};
}
