import { delayed, type DelayOptions } from './types.js';

/** Whether to show that something is waiting. For a component's script. */
export function createWaiting(waiting: () => boolean, options?: DelayOptions) {
	let shown = $state(false);
	const change = delayed((next) => (shown = next), options);
	$effect(() => change(waiting()));
	$effect(() => () => change());
	return {
		get shown() {
			return shown;
		}
	};
}
