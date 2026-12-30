/**
 * The keyboard: which shortcuts there are, and what answers one now.
 *
 * An app declares its shortcuts in one place, read when the app starts, so the
 * settings page can list those of pages nobody has opened yet:
 *
 *   export const keys = defineShortcuts({
 *     newLoan: { keys: 'Alt+N', label: () => 'New loan', where: () => 'Loans' }
 *   });
 *
 * and gives one to an action (`{ label: 'New loan', shortcut: keys.newLoan, … }`).
 * The part that shows the action answers the key while it is on screen, and shows
 * it in the menu or the tooltip. `bindShortcut` is for what is no action.
 */

import { englishLabels } from '../context/labels.js';
import { installRegions } from './regions.js';
import { clashes, isPress, readKeys, refusal, spell, type Shortcut } from './types.js';

export type { Shortcut } from './types.js';

export const isMac = () =>
	typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

const defined = new Map<string, Shortcut>();

/** Refuses what the browser has, what would be typed, and what is taken. */
export function defineShortcuts<T extends Record<string, Shortcut>>(shortcuts: T): T {
	for (const [id, shortcut] of Object.entries(shortcuts)) {
		const why = refusal(readKeys(shortcut.keys));
		if (why) throw new Error(`veelume-ui: shortcut "${id}" cannot be ${shortcut.keys}: ${why}.`);
		add(id, shortcut);
	}
	return shortcuts;
}

function add(id: string, shortcut: Shortcut) {
	for (const [other, taken] of defined) {
		// The same one again is the file loaded anew while developing.
		if (other !== id && clashes(shortcut, taken, englishLabels)) {
			throw new Error(`veelume-ui: ${shortcut.keys} is "${other}" already, not "${id}" as well.`);
		}
	}
	defined.set(id, shortcut);
}

const BROWSER_SEARCH = 'Ctrl+Shift+F';
const OWN_SEARCH = 'Ctrl+F';

/** The kit's own. Some are keys an app may not take. Those of `search` depend on the
 *  window, see `installKeys`. */
export const kitKeys = {
	searchAll: { keys: 'Ctrl+K', label: (l) => l.searchAll() },
	search: { keys: BROWSER_SEARCH, label: (l) => l.goToSearch() },
	settings: { keys: 'Ctrl+,', label: (l) => l.openSettings() },
	shortcuts: { keys: 'Ctrl+/', label: (l) => l.shortcuts() },
	nextRegion: { keys: 'F6', label: (l) => l.nextRegion() },
	previousRegion: { keys: 'Shift+F6', label: (l) => l.previousRegion() }
} satisfies Record<string, Shortcut>;
for (const [id, shortcut] of Object.entries(kitKeys)) add(`kit.${id}`, shortcut);

/** Every shortcut there is, for the page that lists them. */
export const allShortcuts = (): readonly Shortcut[] => [...defined.values()];

// ── what answers ────────────────────────────────────────────────────────────

type Bound = { shortcut: Shortcut; run: () => void; at?: () => HTMLElement | null | undefined };
const bound: Bound[] = [];

/** The innermost, latest one answers. With `at`, only while that is on screen.
 *  Returns what ends it. */
export function bindShortcut(
	shortcut: Shortcut,
	run: () => void,
	at?: () => HTMLElement | null | undefined
): () => void {
	const entry = { shortcut, run, at };
	bound.push(entry);
	return () => {
		const i = bound.indexOf(entry);
		if (i >= 0) bound.splice(i, 1);
	};
}

const answering = (is: (shortcut: Shortcut) => boolean) =>
	bound.findLast(
		({ shortcut, at }) =>
			is(shortcut) && (!at || at()?.checkVisibility({ visibilityProperty: true }))
	);

/** For a page's own search field, `{@attach pageSearch}`: the search key puts the focus
 *  there. The field over a `Surface.List` has it already. */
export const pageSearch = (field: HTMLElement) =>
	bindShortcut(
		kitKeys.search,
		() => {
			field.focus();
			// What is typed next replaces what was searched before.
			if (field instanceof HTMLInputElement) field.select();
		},
		() => field
	);

export const isShortcut = (e: KeyboardEvent, shortcut: Shortcut) =>
	isPress(e, readKeys(shortcut.keys), isMac());

/** For `aria-keyshortcuts`, which the tooltip shows as well. */
export const ariaKeys = (shortcut: Shortcut | undefined) =>
	shortcut && spell(readKeys(shortcut.keys), isMac());

const FIELD = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';
export const isTyping = (target: EventTarget | null) =>
	target instanceof Element && target.matches(FIELD);

/** A dialog is open: the page behind it does not answer. */
export const isBlocked = () => !!document.querySelector('[aria-modal="true"]');

let installed = false;
let own = false;

/** By `setKitContext`; listens once per window. In a window of the app's own no browser
 *  has Ctrl+F, so there it is the search key. */
export function installKeys({ ownWindow = false }: { ownWindow?: boolean } = {}): void {
	if (typeof window === 'undefined') return;
	own = ownWindow;
	kitKeys.search.keys = own ? OWN_SEARCH : BROWSER_SEARCH;
	if (installed) return;
	installed = true;
	installRegions(isBlocked);
	window.addEventListener('keydown', (e) => {
		if (e.defaultPrevented || e.isComposing) return;
		const search = isShortcut(e, kitKeys.search);
		// The web view would open a search of its own, over a dialog as well.
		if (own && search) e.preventDefault();
		if (isBlocked()) return;
		if (!e.ctrlKey && !e.metaKey && !e.altKey && isTyping(e.target)) return;
		const answer =
			answering((s) => isShortcut(e, s)) ??
			// A page without a search field: the search over everything.
			(search ? answering((s) => s === kitKeys.searchAll) : undefined);
		if (!answer) return;
		e.preventDefault();
		if (!e.repeat) answer.run();
	});
}
