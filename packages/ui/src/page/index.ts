/**
 * The page's own frame: its header, and the tabs that switch its views. What is
 * around a page (navigation, bottom bar) is `shell/`.
 */
export { default as Page } from './Page.svelte';
export { default as PageHeader } from './PageHeader.svelte';
export { default as PageBody } from './PageBody.svelte';
export { default as ViewTabs } from './ViewTabs.svelte';
export type { Choice, Scope, ViewItem } from './types.js';
