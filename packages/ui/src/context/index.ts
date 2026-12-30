/**
 * The kit context — the ONLY channel through which app state reaches a kit
 * component. Everything else arrives as props or snippets; a direct app-store
 * import is forbidden (see CLAUDE.md, "Coupling contract").
 *
 * Carries two independent locales. This is not pedantry:
 *
 *   messageLocale     which language the text is in
 *   formattingLocale  how numbers, dates, times and week-start render
 *
 * Windows models these separately and so must we — Starlume's UI is English
 * while its user is German, so 24h and `1.234,56` are correct there. Fusing
 * them forces a choice between an English UI with am/pm and a German UI nobody
 * asked for.
 *
 * Nothing here uses runes. Reactivity comes from the app: the getters call the
 * functions it supplied, so `formattingLocale: () => settings.locale` is read
 * inside a component and tracked normally.
 */

import { forgetSelection } from './selection.js';
import { getContext, onMount, setContext } from 'svelte';
import { installKeys } from '../keys/index.js';
import { createFormat, hourCycleOf, type Format } from '../format/index.js';
import { englishLabels, germanLabels, labelsFor, type LabelBag } from './labels.js';

export type { Format, LabelBag };
export { englishLabels, germanLabels };

export type KitContextInput = {
	/** Language of the UI text. Defaults to `'en'`. */
	messageLocale?: () => string;
	/**
	 * Regional formatting. Defaults to `messageLocale` — correct for the common
	 * case, and overridable exactly because it is often wrong (an English UI for
	 * a German user wants German formatting).
	 */
	formattingLocale?: () => string;
	/** What the app words differently. Everything else is the kit's own text in
	 *  the message locale. */
	labels?: Partial<LabelBag>;
	/**
	 * The page runs in a window of the app's own, as with Tauri or Electron. Then
	 * Ctrl+F goes to the page's search field. In a browser it stays the browser's,
	 * and the key is Ctrl+Shift+F. An app that runs in both asks where it is:
	 * `ownWindow: isTauri()`.
	 */
	ownWindow?: boolean;
};

export type KitContext = {
	readonly messageLocale: string;
	readonly formattingLocale: string;
	readonly labels: LabelBag;
	/**
	 * Derived from `formattingLocale`. Pass straight to bits-ui's date
	 * components — **their default is `en-US`**, so an omitted prop silently
	 * renders am/pm in a German UI. That exact bug is live in connect-neo.
	 */
	readonly hourCycle: 12 | 24;
	/** Values as text, by kind. */
	readonly format: Format;
};

const KIT_CONTEXT = Symbol('veelume-ui');

/**
 * Build a context without touching Svelte's component tree — for tests, for
 * L1 code that needs a locale, and as the implementation behind
 * {@link setKitContext}.
 */
export function createKitContext(input: KitContextInput = {}): KitContext {
	const messageLocale = () => input.messageLocale?.() ?? 'en';
	const formattingLocale = () => input.formattingLocale?.() ?? messageLocale();

	// One merged set per language, kept: components read labels per row.
	const merged = new Map<LabelBag, LabelBag>();
	const labels = () => {
		const own = labelsFor(messageLocale());
		let set = merged.get(own);
		if (!set) merged.set(own, (set = { ...own, ...input.labels }));
		return set;
	};

	const format = createFormat(
		{
			get message() {
				return messageLocale();
			},
			get formatting() {
				return formattingLocale();
			}
		},
		labels
	);

	return {
		get messageLocale() {
			return messageLocale();
		},
		get formattingLocale() {
			return formattingLocale();
		},
		get labels() {
			return labels();
		},
		get hourCycle() {
			return hourCycleOf(formattingLocale());
		},
		format
	};
}

/**
 * Install the context. Call once, during initialisation of the app's root
 * layout.
 */
export function setKitContext(input: KitContextInput = {}): KitContext {
	forgetSelection();
	installKeys(input);
	const ctx = createKitContext(input);
	// Loaded late: the tooltips are a component, which this file is not.
	onMount(() => {
		let end: (() => void) | undefined;
		let gone = false;
		void import('../tooltip/install.js').then(({ installTips }) => {
			if (!gone) end = installTips(ctx);
		});
		return () => {
			gone = true;
			end?.();
		};
	});
	setContext(KIT_CONTEXT, ctx);
	return ctx;
}

let fallback: KitContext | undefined;

/**
 * Read the context. Must be called during component initialisation, like any
 * `getContext`.
 *
 * An app that never called {@link setKitContext} gets an English, `en`-formatted
 * default rather than an error — deliberate, so a component works in isolation
 * (the gallery, a test, a first spike) with zero wiring.
 */
export function getKitContext(): KitContext {
	const ctx = getContext<KitContext | undefined>(KIT_CONTEXT);
	if (ctx) return ctx;
	fallback ??= createKitContext();
	return fallback;
}
