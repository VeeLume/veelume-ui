/** How much of a phone's bar its actions may take, told by the bar they stand in. */
import { getContext, setContext } from 'svelte';

const ROOM = Symbol('veelume-ui:action-room');

/**
 * In pixels. `room` is what the actions may take beside a title of a good length,
 * `most` what the main action may take before it is cut off itself: until then the
 * title gives way. Undefined where nothing runs short.
 */
export type ActionRoom = () => { room: number; most: number } | undefined;

export const setActionRoom = (room: ActionRoom) => setContext(ROOM, room);
export const peekActionRoom = () => getContext<ActionRoom | undefined>(ROOM);

/** The gap between two actions. */
const GAP = 8;

/**
 * Whether the second tier goes behind the More button, so that the main action
 * keeps its words. All of it or nothing: which of two gave way would be a guess.
 */
export function givesWay(
	room: number,
	primary: number,
	/** What each of the others takes. */
	others: readonly number[],
	/** The More button, if it is there anyway. */
	more: number
): boolean {
	const rest = more ? [...others, more] : others;
	return others.length > 0 && rest.reduce((sum, w) => sum + GAP + w, primary) > room;
}

/** About how wide a button is, before it is drawn: 8 px a letter, and its insets. */
export const widthOf = (label: string, icon: boolean, scale: number) =>
	(label.length * 8 + (icon ? 26 : 0)) * scale + 24;

/** The most the main action may take, with a More button beside it. */
export const mostFor = (room: number, more: number) => Math.max(0, room - (more ? more + GAP : 0));
