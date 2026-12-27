<script lang="ts">
	/** What the rows are sorted by, inside a panel. The headings of a table do this
	 *  themselves, so there only the orders that are no column are offered. Internal. */
	import { getKitContext } from '../context/index.js';
	import RadioGroup from '../form/RadioGroup.svelte';
	import Icon from '../icon/Icon.svelte';
	import { writeSort } from '../table/types.js';
	import { getSurfaceContext } from './context.js';

	let { class: klass = '' }: { class?: string } = $props();

	const s = getSurfaceContext();
	const kit = getKitContext();

	const choices = $derived(s.sortChoices);
	const key = $derived(s.sortKeys[0]);
	const value = $derived(s.activeSort?.value ?? key?.id ?? '');
</script>

{#if choices.length}
	<div class={klass}>
		<RadioGroup
			label={kit.labels.sort()}
			options={choices}
			{value}
			onchange={(v) => s.browse.set('sort', v as never)}
		/>
		{#if key && !s.activeSort && s.form !== 'table'}
			<button
				type="button"
				class="vk-control -mx-1 mt-1 flex h-(--control) items-center gap-2 rounded-md px-1 text-sm
				       hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
				onclick={() => s.browse.set('sort', writeSort([{ ...key, down: !key.down }]) as never)}
			>
				<Icon icon={key.down ? 'descending' : 'ascending'} />
				{key.down ? kit.labels.descending() : kit.labels.ascending()}
			</button>
		{/if}
	</div>
{/if}
