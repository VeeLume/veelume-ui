/**
 * The settings navigation model, lifted from stibu: categories as DATA, in
 * display order. Adding a setting is one entry here plus one small page under
 * the settings route — nothing else changes.
 *
 * stibu's `demoOnly` flag is deliberately NOT here: which categories an
 * account sees is an app policy, and the general mechanism is filtering the
 * array before passing it — no kit API needed.
 */

import type { Icon } from '../theme/types.js';

export type SettingsCategory = {
	id: string;
	label: string;
	/** One line under the label — what lives in this category. */
	description?: string;
	icon?: Icon;
	path: string;
};

/** The page of the shortcuts. It is the kit's, so no route of the app has to exist
 *  for it. */
export const shortcutsPath = (root: string) => `${root}?shortcuts`;

/** Whether the user is in this category. */
export function isOpen(url: URL, category: Pick<SettingsCategory, 'path'>): boolean {
	const [path, query] = category.path.split('?');
	if (query) return url.pathname === path && url.searchParams.has(query);
	return url.pathname === path || url.pathname.startsWith(`${path}/`);
}
