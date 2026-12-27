/**
 * @veelume/ui/lab: parts that are in the kit but not settled.
 *
 * A part comes in here from its first use in an app, so it stops being built a
 * second time somewhere else. It needs a gallery page, marked as lab, and may
 * still change in any version. It moves to the main entry once its gallery page
 * shows every state and the look has been approved.
 */
export { default as Slider } from './Slider.svelte';
export { default as Links } from './Links.svelte';
export type { RowLink } from './Links.svelte';
