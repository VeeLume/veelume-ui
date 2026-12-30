/**
 * The kit's shared design vocabulary — types needed by ≥2 modules where
 * importing from the natural owner would cross layers (the admission test;
 * see CLAUDE.md). No markup, no barrel: import these by their real path.
 */

import type { Component, ComponentType } from 'svelte';
import type { IconName } from '../icon/meanings.js';

/**
 * What every `icon` prop takes: a meaning the kit draws (`'delete'`), or the
 * app's own component for what only that app has.
 *
 * Both component eras are admitted: lucide-svelte ships Svelte 4 classes
 * (`ComponentType`), others ship runes-era components.
 */
export type Icon = IconName | Component<Record<string, unknown>> | ComponentType;

/** For `Icon.svelte` alone: a union of components cannot be rendered as is. */
export type IconOf = Component<Record<string, unknown>>;

/**
 * What a colour means. Lives here rather than in `badge/` because the L1 `Row`
 * type carries a tone, and the type spine must not import an L2 module.
 */
export type StatusTone = 'primary' | 'neutral' | 'success' | 'warning' | 'destructive' | 'info';

/**
 * A status, or a colour of the app's own by the name its theme gives it
 * (`hue-wood`, from `veelume-theme --extra wood=60`), for a category.
 */
export type Tone = StatusTone | `hue-${string}`;

/**
 * One badge, ready to draw. With `dot` it says how something stands right now
 * ("Up to date", "Running"): a dark pill with a dot in the tone. Without, what kind
 * something is, filled in the tone.
 */
export type Badge = { label: string; tone: Tone; dot?: boolean };
