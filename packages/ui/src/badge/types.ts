/**
 * StatusBadge's model. Distilled from four stibu components
 * (`OrderStatusBadge`, `GiftCardStatusBadge`, `VoucherStatusBadge`,
 * `DocumentRoleBadge`) that were one component with different maps — the
 * named variation is the status→(label, tone) map and NOTHING else, so the
 * kit ships the pill and the tone set, and each domain ships a map.
 *
 * The tone set itself lives in `theme/types.ts` — the L1 surface types carry
 * a resolved tone, so the vocabulary sits below both modules.
 */

import type { Icon, StatusTone, Tone } from '../theme/types.js';

export type { StatusTone, Tone };

/** Labels are functions so an app wires its i18n (`m.loan_out()`) directly
 *  and it resolves at render time — stibu hardcoded German labels in the
 *  component, which is the coupling this package exists to forbid. */
export type StatusStyle = { label: () => string; tone: Tone };

export type StatusMap<S extends string = string> = Partial<Record<S, StatusStyle>>;

/** 20px high, the one pill in the kit: a pill always means a status. */
export const statusBadgeClass =
	'inline-flex h-5 shrink-0 items-center rounded-full px-2 text-xs font-medium whitespace-nowrap';

/**
 * Map lookup with the donors' two edge rules baked in: no status → nothing
 * (a badge is optional information, not a required column), unknown status →
 * the RAW string on neutral (show the data, never hide it behind a map miss).
 */
export function resolveStatus(
	map: StatusMap,
	status: string | null | undefined
): { label: string; tone: Tone } | null {
	if (status == null || status === '') return null;
	const style = map[status];
	return style ? { label: style.label(), tone: style.tone } : { label: status, tone: 'neutral' };
}

/** Something to open or take away: a linked record, a person on an order. */
export type ChipItem = {
	key: string;
	label: string;
	icon?: Icon;
	/** Where it leads. */
	href?: string;
	/** Longer words for the pointer, when the label is short for something. */
	title?: string;
};

/**
 * Which chip takes the keyboard after one is removed: the one that moves into
 * its place, else the one before it. -1 when none is left.
 */
export const nextAfterRemoval = (removed: number, left: number) => Math.min(removed, left - 1);
