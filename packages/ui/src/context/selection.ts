/**
 * Lets go of selected text once the user has moved on.
 *
 * An app makes everything but its text unselectable, as a desktop window does.
 * Chromium then keeps the last selection when such a place is clicked, and goes on
 * reporting a field's text as selected after the field was left. Nobody sees it,
 * but whatever reads the selection does: a translator offers itself at every click.
 */
const FIELD = 'input, textarea, [contenteditable]';

let installed = false;

export function forgetSelection(): void {
	if (installed || typeof window === 'undefined') return;
	installed = true;

	const forget = () => {
		const selection = getSelection();
		if (selection?.type === 'Range') selection.removeAllRanges();
	};

	window.addEventListener('mousedown', (e) => {
		// Prevented: the press is meant to leave the text alone, as in a menu under a field.
		if (e.button !== 0 || e.defaultPrevented || !(e.target instanceof Element)) return;
		const style = getComputedStyle(e.target);
		// Where text can be selected, the browser does it.
		if ((style.userSelect || style.webkitUserSelect) === 'none') forget();
	});
	window.addEventListener('focusout', (e) => {
		// Another window came to the front. The field is still the one being edited.
		if (!document.hasFocus()) return;
		if (e.target instanceof Element && e.target.matches(FIELD)) forget();
	});
}
