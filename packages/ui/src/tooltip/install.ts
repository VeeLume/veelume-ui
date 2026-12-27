/** Puts the tooltips on the page, once per window. Internal. */
import { mount } from 'svelte';
import type { KitContext } from '../context/index.js';
import Tips from './Tips.svelte';

const contexts: KitContext[] = [];
let mounted = false;

/** The latest context speaks: a part of the app may have its own language. Returns
 *  what ends it. */
export function installTips(ctx: KitContext): () => void {
	contexts.push(ctx);
	if (!mounted) {
		mounted = true;
		mount(Tips, { target: document.body, props: { kit: () => contexts.at(-1) ?? ctx } });
	}
	return () => {
		const i = contexts.lastIndexOf(ctx);
		if (i >= 0) contexts.splice(i, 1);
	};
}
