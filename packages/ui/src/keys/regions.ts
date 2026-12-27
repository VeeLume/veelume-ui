/**
 * F6 goes from one area of the page to the next, Shift+F6 back: the sidebar, the
 * page's header, the list, the record. Tab moves within one.
 *
 * An area is what carries `data-region`. Of nested ones the outer counts. Coming
 * back to an area leads to where the focus was in it.
 */

const STOPS =
	'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), ' +
	'textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

const shown = (el: Element) => (el as HTMLElement).checkVisibility({ visibilityProperty: true });

const last = new WeakMap<Element, HTMLElement>();

export function regions(): HTMLElement[] {
	const all = [...document.querySelectorAll<HTMLElement>('[data-region]')].filter(shown);
	const outer = all.filter((el) => !el.parentElement?.closest('[data-region]'));
	// A page made of none of the kit's parts is one area itself.
	const main = document.querySelector<HTMLElement>('main');
	if (main && shown(main) && !outer.some((el) => main.contains(el) || el.contains(main))) {
		const at = outer.findIndex(
			(el) => main.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING
		);
		outer.splice(at < 0 ? outer.length : at, 0, main);
	}
	return outer;
}

/** Where the focus goes in an area: where it was, what is selected, the first stop. */
export function enter(region: HTMLElement): void {
	const before = last.get(region);
	const stops = [...region.querySelectorAll<HTMLElement>(STOPS)].filter(
		(el) => el.tabIndex >= 0 && shown(el)
	);
	const target =
		(before && region.contains(before) && before.tabIndex >= 0 && shown(before) && before) ||
		stops.find((el) => el.matches('[aria-current="page"], [aria-selected="true"]')) ||
		stops[0];
	if (target) return target.focus();
	// Nothing to press in it: it takes the focus itself, so arrow keys scroll it.
	region.tabIndex = -1;
	region.focus();
}

export function installRegions(blocked: () => boolean): void {
	window.addEventListener('focusin', (e) => {
		if (!(e.target instanceof HTMLElement)) return;
		for (
			let el = e.target.closest('[data-region], main');
			el;
			el = el.parentElement?.closest('[data-region], main') ?? null
		)
			last.set(el, e.target);
	});
	window.addEventListener('keydown', (e) => {
		if (e.key !== 'F6' || e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented) return;
		if (blocked()) return;
		const all = regions();
		if (!all.length) return;
		e.preventDefault();
		const at = all.findIndex((el) => el.contains(document.activeElement));
		const by = e.shiftKey ? -1 : 1;
		const next = at < 0 ? (e.shiftKey ? all.length - 1 : 0) : (at + by + all.length) % all.length;
		enter(all[next]!);
	});
}
