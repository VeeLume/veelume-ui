<script lang="ts">
	/** A shortcut as it is printed on the keyboard. Quiet in a menu, as keys on the
	 *  page that lists them. */
	import { getKitContext } from '../context/index.js';
	import { isMac } from './index.js';
	import { writeKeys } from './types.js';

	let {
		keys,
		caps = false,
		class: klass = ''
	}: {
		/** "Ctrl+K" */
		keys: string;
		/** Each key drawn as one. */
		caps?: boolean;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const names = $derived(writeKeys(keys, kit.labels, isMac()));
</script>

{#if caps}
	<span class="inline-flex items-center gap-1 {klass}">
		{#each names as name, i (i)}
			<kbd
				class="grid h-6 min-w-6 place-items-center rounded-sm border border-border bg-muted px-1.5 font-sans text-xs"
				>{name}</kbd
			>
		{/each}
	</span>
{:else}
	<kbd class="font-sans text-xs whitespace-nowrap {klass}">{names.join('+')}</kbd>
{/if}
