/**
 * A tone as something to draw with: a badge's tint, or a bar's fill.
 *
 * A status tone is one of the kit's six. `hue-wood` is a colour of the app's
 * own, named in its theme (`veelume-theme --extra wood=60`), for categories
 * that are no status. Its classes cannot be written ahead, since only the app
 * knows the names, so it comes as a style.
 */
import type { StatusTone, Tone } from './types.js';

export type Look = { class: string; style?: string };

const TINTS: Record<StatusTone, string> = {
	primary: 'bg-accent text-primary',
	neutral: 'bg-secondary text-muted-foreground',
	success: 'bg-success-tint text-success',
	warning: 'bg-warning-tint text-warning',
	info: 'bg-info-tint text-info',
	destructive: 'bg-destructive-tint text-destructive'
};

const FILLS: Record<StatusTone, string> = {
	primary: 'bg-primary',
	neutral: 'bg-outline',
	success: 'bg-success',
	warning: 'bg-warning',
	info: 'bg-info',
	destructive: 'bg-destructive'
};

const isStatus = (tone: Tone): tone is StatusTone => tone in FILLS;

/** A quiet ground with readable text on it. */
export const tintOf = (tone: Tone): Look =>
	isStatus(tone)
		? { class: TINTS[tone] }
		: { class: '', style: `background-color:var(--${tone}-tint);color:var(--${tone}-text)` };

/** The solid colour of a mark: a bar, a segment, a dot. */
export const fillOf = (tone: Tone): Look =>
	isStatus(tone) ? { class: FILLS[tone] } : { class: '', style: `background-color:var(--${tone})` };
