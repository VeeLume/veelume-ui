/**
 * The notification funnel — Hearth's design, with Starlume's port supplying
 * the named variation (a `source` tag; adapter-fed entries that skip the
 * toast stack; external identity for dedupe).
 *
 * ONE entry point drives every surface: `notify()` for in-app code,
 * `ingest()` for transport adapters (a backend `notify` event, a hydration
 * sweep after the webview was suspended). Two surfaces read one list — the
 * transient toast stack and the persistent center — so nothing can appear
 * in one and be missing from the other.
 *
 * Session-memory only, bounded. Durable notification history is a backend
 * concern (Starlume keeps a Rust-side ring buffer and re-syncs on focus);
 * the store's job is what THIS session was told. Likewise the native-toast
 * fallback for hidden windows lives in the app's Rust, not here — a
 * suspended webview runs no JS, so no frontend store can cover that case.
 *
 * A module singleton, like `breakpoints`: every donor converged on exactly
 * one funnel per app, and two stores would mean two bells disagreeing.
 */

import type { IconName } from '../icon/meanings.js';
import { createOffer, type Offer } from './undo.js';

export type NotifLevel = 'info' | 'success' | 'warning' | 'error';

/** Where it leads, or what it does. The center keeps it, so what it does has
 *  to be possible later as well; what is only possible for a moment is an
 *  `offerUndo`. */
export type NotifAction = { label: string } & (
	{ href: string; onclick?: undefined } | { onclick: () => void; href?: undefined }
);

export type NotifInput = {
	level: NotifLevel;
	title: string;
	body?: string | null;
	action?: NotifAction | null;
	/** Who raised it — a module or service id, rendered as a tag (Starlume's delta). */
	source?: string | null;
};

export type Notification = NotifInput & {
	id: string;
	ts: number;
	read: boolean;
	/** Whether the toast stack should surface it — false for hydrated backlog:
	 *  returning to a wall of stale toasts is noise; the bell badge covers them. */
	popToast: boolean;
};

/**
 * Which levels' toasts persist until dismissed. Identical in both donors:
 * outcomes you glance at fade, problems you must act on stay.
 */
const STICKY: Record<NotifLevel, boolean> = {
	info: false,
	success: false,
	warning: true,
	error: true
};

export function isSticky(level: NotifLevel): boolean {
	return STICKY[level];
}

/** Both donors bound the log; Starlume matches its backend ring buffer. */
const MAX_ITEMS = 100;

let items = $state<Notification[]>([]);
let counter = 0;
/** External keys already ingested — an adapter may deliver the same record
 *  via a live event AND a later hydration sweep. */
const seenKeys = new Set<string>();

function insert(n: Notification) {
	items = [n, ...items].sort((a, b) => b.ts - a.ts).slice(0, MAX_ITEMS);
}

/** Reactive read access — components use `notifications.items` / `.unread`. */
export const notifications = {
	get items() {
		return items;
	},
	get unread() {
		return items.reduce((acc, n) => acc + (n.read ? 0 : 1), 0);
	},
	get hasUnread() {
		return items.some((n) => !n.read);
	}
};

/** The in-app entry point. Always toasts — code that does not want a toast
 *  is describing backlog, which is `ingest`'s case. */
export function notify(input: NotifInput): Notification {
	const n: Notification = {
		id: `l${counter++}`,
		ts: Date.now(),
		read: false,
		popToast: true,
		level: input.level,
		title: input.title,
		body: input.body ?? null,
		action: input.action ?? null,
		source: input.source ?? null
	};
	insert(n);
	return n;
}

/**
 * The adapter entry point. `key` is the record's identity on its own
 * transport — ingesting the same key twice is a no-op, which is what lets a
 * live event stream and a catch-up sweep overlap without double entries.
 * `toast: false` is the hydrated-backlog case; `ts` keeps the record's own
 * ordering rather than arrival time.
 */
export function ingest(
	input: NotifInput & { key: string; ts?: number },
	opts: { toast?: boolean } = {}
): Notification | null {
	if (seenKeys.has(input.key)) return null;
	seenKeys.add(input.key);
	const n: Notification = {
		id: `k${input.key}`,
		ts: input.ts ?? Date.now(),
		read: false,
		popToast: opts.toast ?? true,
		level: input.level,
		title: input.title,
		body: input.body ?? null,
		action: input.action ?? null,
		source: input.source ?? null
	};
	insert(n);
	return n;
}

// ── undo ────────────────────────────────────────────────────────────────────

export type UndoOffer = Offer & { id: string; title: string };

let offers = $state.raw<UndoOffer[]>([]);

/** What the toasts still offer to take back. */
export const undoOffers = {
	get items() {
		return offers;
	}
};

/**
 * Says what was just done and offers to take it back, for as long as the toast
 * is there. For small things; what cannot be taken back, or would be a loss, is
 * asked about first (`ConfirmDialog`). Which of the two is the app's to decide,
 * for each action.
 *
 * Hide the thing at once and do the real deletion in `done`, or do it at once
 * and restore it in `undo`. Exactly one of the two is called. `done` also runs
 * when the page is closed, so nothing is left half deleted.
 *
 * It is not kept in the center: later there would be nothing to take back.
 */
export function offerUndo(input: { title: string; undo: () => void; done?: () => void }): {
	close: () => void;
} {
	const id = `u${counter++}`;
	const leave = () => (offers = offers.filter((o) => o.id !== id));
	const offer = createOffer({
		undo: () => (leave(), input.undo()),
		done: () => (leave(), input.done?.())
	});
	offers = [{ ...offer, id, title: input.title }, ...offers];
	return { close: offer.close };
}

export function dismiss(id: string) {
	items = items.filter((n) => n.id !== id);
}

export function markAllRead() {
	if (items.some((n) => !n.read)) {
		items = items.map((n) => (n.read ? n : { ...n, read: true }));
	}
}

export function clearAll() {
	items = [];
}

/** One source, so a toast and a center row agree on what an error looks like. */
export const notifLevelClass: Record<NotifLevel, string> = {
	info: 'text-info',
	success: 'text-success',
	warning: 'text-warning',
	error: 'text-destructive'
};

/** Drawn solid: a status is told apart by its shape as well as its colour. */
export const notifIcon: Record<NotifLevel, IconName> = {
	info: 'info',
	success: 'success',
	warning: 'warning',
	error: 'failed'
};
