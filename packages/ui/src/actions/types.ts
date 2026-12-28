/**
 * The three-tier action system.
 *
 * The invariant is POSITION, not appearance: the one forward action sits
 * top-right on every surface — a list, a record, a form — so a user never hunts
 * for it. stibu arrived at this watching a real user struggle, and connect-neo
 * adopted it ("Tier ① and therefore last, so the one forward action sits
 * top-right on every surface exactly as it does inside a record").
 *
 *   ① primary    filled. THE forward action. At most one.
 *   ② secondary  grey. Edit, export — reachable but not the point.
 *   ③ overflow   `⋮` menu. Rare or destructive. Rendered only when non-empty.
 *
 * Left-to-right within a right-aligned cluster, so the primary anchors the
 * group and the overflow ends it.
 *
 * Tiers are DATA rather than snippets on purpose: the whole value is that no
 * screen gets to invent its own arrangement. An app that genuinely needs
 * something other than a button passes `leading`.
 */

import type { Shortcut } from '../keys/types.js';
import type { Icon, IconOf } from '../theme/types.js';

/** The shared icon union (`theme/types.ts`), under this module's name. */
export type ActionIcon = Icon;

export type { IconOf };

/**
 * What stands between a press and a loss. The app says which for every destructive
 * action, there is no default:
 *
 * - `ask`: a question first, naming the thing ("Delete the draft for Dune?"), for
 *   what cannot be taken back or weighs a lot. `because` says what will happen. The
 *   button that does it carries the action's own label, so that is a verb.
 * - `undone`: it happens at once and a toast says so ("Draft deleted") and takes it
 *   back. `onclick` only hides the thing, `done` really deletes it once the toast is
 *   gone, `undo` brings it back.
 * - `'own'`: the action opens something that asks by itself.
 *
 * ⚑ `undo` and `done` run later, when another record may be open. Build the actions
 * in a function that is given the record, not from what is selected right now.
 */
export type Guard =
	| { ask: string; because?: string }
	| { undone: string; undo: () => void; done?: () => void }
	| 'own';

export type Action = ActionBase &
	(
		| { destructive?: false; guard?: Guard }
		/** Rare and in the destructive colour: last in a menu, apart from the rest. */
		| { destructive: true; guard: Guard }
	);

type ActionBase = {
	label: string;
	/** The label where a phone's bar has little room: "Save" for "Save 3 changes".
	 *  Only the main action shows it, since the others are icons there. */
	short?: string;
	icon?: ActionIcon;
	/** Use one or the other: `href` renders an anchor, `onclick` a button. A question
	 *  waits for the promise `onclick` returns, and shows why it failed. */
	onclick?: () => unknown;
	href?: string;
	/** Answers these keys while the action is on screen, and shows them. */
	shortcut?: Shortcut;
	disabled?: boolean;
	/**
	 * The action is running: renders disabled with a spinner in the icon slot.
	 *
	 * A plain boolean, matching `disabled` on this same type rather than the
	 * getter `NavItem.badge` uses — consistency within a type beats precedent
	 * across types, and the failure mode is identical either way (an action
	 * array built outside a `$derived` never updates either flag).
	 *
	 * Every app in the fleet hand-rolls `disabled={busy}` on its async
	 * buttons; making it a tier property means the position invariant covers
	 * the pending state too, instead of each screen inventing one.
	 */
	busy?: boolean;
	/** Falls back to `label`; useful when the label is collapsed on narrow. */
	title?: string;
};

/** An action that can be used now. */
export const isReady = (a: Action): boolean => !a.disabled && !a.busy && !!(a.onclick || a.href);

/**
 * A menu's items as they stand: what destroys comes last and apart. Icons are drawn
 * when every item has one, since a gap among them says that something is missing.
 */
export function arranged(actions: readonly Action[]): { icons: boolean; groups: Action[][] } {
	const groups = [actions.filter((a) => !a.destructive), actions.filter((a) => a.destructive)];
	return { icons: actions.every((a) => a.icon), groups: groups.filter((g) => g.length) };
}
