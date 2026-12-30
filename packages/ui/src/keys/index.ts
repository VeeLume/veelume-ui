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

/** The kit's own. Some are keys an app may not take. */
export const kitKeys = {
	searchAll: { keys: 'Ctrl+K', label: (l) => l.searchAll() },
	search: { keys: 'Ctrl+Shift+F', label: (l) => l.goToSearch() },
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

/** For a page's own search field, `{@attach pageSearch}`: Ctrl+Shift+F puts the focus
 *  there. The field over a `Surface.List` has it already. */
export const pageSearch = (field: HTMLElement) =>
	bindShortcut(
		kitKeys.search,
		() => field.focus(),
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

/** Once per window, by `setKitContext`. */
export function installKeys(): void {
	if (installed || typeof window === 'undefined') return;
	installed = true;
	installRegions(isBlocked);
	window.addEventListener('keydown', (e) => {
		if (e.defaultPrevented || e.isComposing || isBlocked()) return;
		if (!e.ctrlKey && !e.metaKey && !e.altKey && isTyping(e.target)) return;
		for (const { shortcut, run, at } of bound.toReversed()) {
			if (!isShortcut(e, shortcut)) continue;
			if (at && !at()?.checkVisibility({ visibilityProperty: true })) continue;
			e.preventDefault();
			if (!e.repeat) run();
			return;
		}
	});
}
