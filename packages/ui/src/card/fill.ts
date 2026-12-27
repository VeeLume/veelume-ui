/**
 * A card on a dashboard is as high as its place, whatever is in it. A chart then takes
 * the height that is left, and a short list as many rows as fit. Neither asks for
 * height of its own; text does, and makes its row of cards higher instead of being cut.
 *
 * On a page of cards those in one row are equally high, and the one with the most
 * decides. There a chart grows into what is left, but keeps the height it asks for.
 */
import { getContext, setContext } from 'svelte';

const FILL = Symbol('veelume-ui:fill');

/** What gives a card its height: its place on a dashboard, or its row on a page. */
export type Fill = 'place' | 'row';
export const setFill = (by: Fill): void => void setContext(FILL, by);
export const fills = (): Fill | undefined => getContext<Fill | undefined>(FILL);
