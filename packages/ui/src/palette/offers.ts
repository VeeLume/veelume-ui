/** The actions on screen right now, for the palette to find. Internal. */
import type { Action } from '../actions/types.js';

export type Offer = {
	actions: () => readonly Action[];
	/** Through the guard of the part that shows them. */
	run: (action: Action) => void;
	at: () => HTMLElement | null | undefined;
};

const offers = new Set<Offer>();

/** Returns what ends it. */
export function offerActions(offer: Offer): () => void {
	offers.add(offer);
	return () => offers.delete(offer);
}

export const offered = (): Offer[] =>
	[...offers].filter((o) => o.at()?.checkVisibility({ visibilityProperty: true }));
