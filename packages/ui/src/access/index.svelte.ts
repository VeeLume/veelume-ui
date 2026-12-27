/**
 * What a person needs from every app they use, chosen in `Settings.Accessibility`
 * and kept on this device.
 *
 * It applies itself as soon as the kit is loaded, before anything is drawn, as
 * attributes on `<html>`: `data-contrast` and `data-status` pick the colours that
 * `veelume-theme` wrote beside the usual ones, `data-text` the size of the text and
 * `data-motion` stops what moves (`styles.css`). An app has nothing to wire.
 *
 * Where the system has the same setting, the usual choice is to follow it.
 */
import { storedValue } from '../stored/index.svelte.js';
import { breakpoints } from '../theme/breakpoints.svelte.js';

/** One choice. The first of `all` is the usual one. */
const choice = <T extends string>(name: string, all: readonly [T, ...T[]]) =>
	storedValue<T>(`veelume:${name}`, all[0], (v): v is T => (all as readonly unknown[]).includes(v));

const contrast = choice('contrast', ['system', 'normal', 'more']);
const status = choice('status', ['green-red', 'blue-orange']);
const text = choice('text', ['normal', 'large', 'larger']);
const motion = choice('motion', ['system', 'less']);
const messages = choice('messages', ['timed', 'stay']);

const query = (q: string) => (typeof window === 'undefined' ? null : window.matchMedia(q));
const wantsContrast = query('(prefers-contrast: more)');
const wantsStill = query('(prefers-reduced-motion: reduce)');

function apply() {
	if (typeof document === 'undefined') return;
	const { dataset } = document.documentElement;
	const set = (name: string, value: string, isOn: boolean) => {
		if (isOn) dataset[name] = value;
		else delete dataset[name];
	};
	const hasMore =
		contrast.value === 'more' || (contrast.value === 'system' && !!wantsContrast?.matches);
	set('contrast', 'more', hasMore);
	set('status', status.value, status.value !== 'green-red');
	set('text', text.value, text.value !== 'normal');
	set('motion', 'less', motion.value === 'less');
	breakpoints.measure();
}

/** Reactive, and to be written to: `access.text = 'large'`. */
export const access = {
	get contrast() {
		return contrast.value;
	},
	set contrast(next) {
		contrast.value = next;
		apply();
	},
	get status() {
		return status.value;
	},
	set status(next) {
		status.value = next;
		apply();
	},
	get text() {
		return text.value;
	},
	set text(next) {
		text.value = next;
		apply();
	},
	get motion() {
		return motion.value;
	},
	set motion(next) {
		motion.value = next;
		apply();
	},
	/** Whether messages go by themselves. */
	get messages() {
		return messages.value;
	},
	set messages(next) {
		messages.value = next;
	},
	/** Nothing should glide, whether the system says so or the user here. */
	get still(): boolean {
		return motion.value === 'less' || !!wantsStill?.matches;
	}
};

wantsContrast?.addEventListener('change', apply);
apply();
