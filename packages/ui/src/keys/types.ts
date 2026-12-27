/**
 * Keyboard shortcuts: how one is written, whether it may exist, and whether a
 * key press is it. Pure, tested.
 */

import type { LabelBag } from '../context/labels.js';

export type Shortcut = {
	/** "Ctrl+Shift+F", "Alt+N", "Delete". Ctrl is the Command key on a Mac. */
	keys: string;
	/** What it does, on the shortcuts page of the settings. */
	label: (labels: LabelBag) => string;
	/** Where it works, its heading on that page. Everywhere when left out. */
	where?: (labels: LabelBag) => string;
};

export type Combo = { ctrl: boolean; alt: boolean; shift: boolean; key: string };

/** Reads "Ctrl+K". The order of the modifiers does not matter. */
export function readKeys(keys: string): Combo {
	const parts = keys.split('+').map((p) => p.trim());
	const key = parts.pop() ?? '';
	const combo = { ctrl: false, alt: false, shift: false, key };
	for (const part of parts) {
		const name = part.toLowerCase();
		if (name !== 'ctrl' && name !== 'alt' && name !== 'shift')
			throw new Error(`"${keys}": ${part}?`);
		combo[name] = true;
	}
	if (!key) throw new Error(`"${keys}" names no key`);
	if (/^[a-z]$/.test(key)) combo.key = key.toUpperCase();
	return combo;
}

/** Whether Shift is part of the shortcut, or only how a keyboard writes the sign:
 *  "/" is Shift+7 on a German one. */
const shiftCounts = (key: string) => key.length > 1 || /[A-Z0-9]/.test(key);

type Press = Pick<KeyboardEvent, 'key' | 'code' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey'>;

export function isPress(e: Press, combo: Combo, mac = false): boolean {
	const command = mac ? e.metaKey : e.ctrlKey;
	const other = mac ? e.ctrlKey : e.metaKey;
	if (command !== combo.ctrl || other || e.altKey !== combo.alt) return false;
	if (shiftCounts(combo.key) && e.shiftKey !== combo.shift) return false;
	const key = e.key.length === 1 ? e.key.toUpperCase() : e.key;
	// Option writes another letter on a Mac, so the key itself is asked.
	return key === combo.key || (combo.alt && e.code === `Key${combo.key}`);
}

/** One spelling for equal shortcuts, and what `aria-keyshortcuts` wants. */
export function spell({ ctrl, alt, shift, key }: Combo, mac = false): string {
	return [ctrl && (mac ? 'Meta' : 'Control'), alt && 'Alt', shift && 'Shift', key]
		.filter(Boolean)
		.join('+');
}

/** The keys as they are printed on the keyboard, in the reader's language. */
export function writeKeys(keys: string, labels: Pick<LabelBag, 'keyName'>, mac = false): string[] {
	const { ctrl, alt, shift, key } = readKeys(keys);
	const names = [ctrl && (mac ? 'Meta' : 'Control'), alt && 'Alt', shift && 'Shift', key];
	return names.filter((n) => n !== false).map((n) => labels.keyName({ key: n }));
}

// ── what is refused ─────────────────────────────────────────────────────────

const CTRL = new Set([...'ACDFGHJLNOPQRSTUVWXYZ0123456789-=', 'Tab', 'F4']);
const CTRL_SHIFT = new Set([...'ABCIJMNOPQRTVWZ', 'Tab', 'Delete']);
const ALT = new Set([...'DEF', 'ArrowLeft', 'ArrowRight', 'Home', 'F4', 'Tab', 'Space']);
/** What may stand without Ctrl or Alt. The rest writes, moves or is the browser's. */
const ALONE = new Set(['Delete', 'Insert', 'F4', 'F8', 'F9']);

/** Why a shortcut cannot be, for whoever is writing it. Null when it can. */
export function refusal({ ctrl, alt, shift, key }: Combo): string | null {
	if (ctrl && alt) return 'Ctrl and Alt together write signs such as € on many keyboards';
	if (ctrl && (shift ? CTRL_SHIFT : CTRL).has(key)) return 'the browser has it';
	if (alt && ALT.has(key)) return 'the browser has it';
	if (ctrl || alt) return null;
	if (key.length === 1) return 'a letter alone never acts, it is typed';
	return ALONE.has(key) ? null : 'without Ctrl or Alt it already moves, writes or is the browser’s';
}

/** Two shortcuts that would answer the same press in the same place. */
export function clashes(a: Shortcut, b: Shortcut, labels: LabelBag): boolean {
	if (spell(readKeys(a.keys)) !== spell(readKeys(b.keys))) return false;
	return !a.where || !b.where || a.where(labels) === b.where(labels);
}
