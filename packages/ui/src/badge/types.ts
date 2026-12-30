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

import { tintOf, type Look } from '../theme/tones.js';
import type { Badge, Icon, StatusTone, Tone } from '../theme/types.js';

export type { Badge, StatusTone, Tone };

/** Labels are functions so an app wires its i18n (`m.loan_out()`) directly
 *  and it resolves at render time — stibu hardcoded German labels in the
 *  component, which is the coupling this package exists to forbid. */
export type StatusStyle = { label: () => string; tone: Tone; dot?: boolean };

export type StatusMap<S extends string = string> = Partial<Record<S, StatusStyle>>;

/** The one pill in the kit: it always means a status. */
const PILL = 'inline-flex shrink-0 items-center rounded-full text-xs whitespace-nowrap';

const FILLED = 'h-5 px-2 font-medium';

/** Higher than a filled one, since its outline and the dot take room. The dot is drawn
 *  by the class alone, so a list's row stays one element. */
const DOT =
	'h-6 gap-1.5 border border-border bg-sunk px-2.5 before:size-2 before:shrink-0 before:rounded-full before:bg-(--dot)';

/** Only what wants something done is written in its colour as well. */
const DOT_TEXT: Partial<Record<Tone, string>> = {
	warning: 'text-warning',
	destructive: 'text-destructive'
};

/** A badge's classes and style, for every place that draws one. */
export function badgeLook({ tone, dot }: Pick<Badge, 'tone' | 'dot'>): Look {
	if (!dot) {
		const tint = tintOf(tone);
		return { class: `${PILL} ${FILLED} ${tint.class}`, style: tint.style };
	}
	return {
		class: `${PILL} ${DOT} ${DOT_TEXT[tone] ?? 'text-muted-foreground'}`,
		style: `--dot:var(--${tone === 'neutral' ? 'outline' : tone})`
	};
}

/**
 * Map lookup with the donors' two edge rules baked in: no status → nothing
 * (a badge is optional information, not a required column), unknown status →
 * the RAW string on neutral (show the data, never hide it behind a map miss).
 */
export function resolveStatus(map: StatusMap, status: string | null | undefined): Badge | null {
	if (status == null || status === '') return null;
	const style = map[status];
	return style
		? { label: style.label(), tone: style.tone, dot: style.dot }
		: { label: status, tone: 'neutral' };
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
