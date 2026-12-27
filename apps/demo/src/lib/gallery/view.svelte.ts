/**
 * How the gallery is being looked at: every axis a component has to survive.
 * Stored, so the phone frame (a page of its own) opens with the same choices.
 */
import { storedValue, themeCss, type Seed } from '@veelume/ui';

const oneOf =
	<T extends string>(...all: T[]) =>
	(v: unknown): v is T =>
		all.includes(v as T);

export type Width = 'full' | 'tablet' | 'phone';

/** Accents that pull in different directions: deep, light, warm, none at all. */
export const seeds: Record<string, Seed | null> = {
	blue: null,
	violet: { neutral: { hue: 290, chroma: 0.012 }, accent: '#a78bfa' },
	green: { neutral: { hue: 160, chroma: 0.006 }, accent: '#0b6b4f', accentDark: '#52b69a' },
	amber: { neutral: { hue: 50, chroma: 0.012 }, accent: '#e5a030' },
	grey: { neutral: { hue: 0, chroma: 0 }, accent: '#262626', accentDark: '#e5e5e5' }
};

const width = storedValue<Width>(
	'veelume-ui-demo:g-width',
	'full',
	oneOf('full', 'tablet', 'phone')
);
const language = storedValue('veelume-ui-demo:g-language', 'en', oneOf('en', 'de'));
const region = storedValue(
	'veelume-ui-demo:g-region',
	'de-DE',
	oneOf('de-DE', 'en-GB', 'en-US', 'fr-FR', 'ja-JP')
);
const accent = storedValue('veelume-ui-demo:g-accent', 'blue', oneOf(...Object.keys(seeds)));

export const view = {
	width,
	language,
	region,
	accent,
	/** Overrides the app's own colours; empty for the one it ships. */
	get css() {
		const seed = seeds[accent.value];
		return seed ? themeCss({ ...seed, extra: { glass: 195, wood: 60, fabric: 300 } }) : '';
	}
};
