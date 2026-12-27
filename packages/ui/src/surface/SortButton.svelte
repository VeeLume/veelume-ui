<script lang="ts">
	/** The order of the rows beside a field of filter words, which has no panel of its
	 *  own to put it in. Internal. */
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import Popup from '../popup/Popup.svelte';
	import { getSurfaceContext } from './context.js';
	import SortChoice from './SortChoice.svelte';

	const s = getSurfaceContext();
	const kit = getKitContext();
	let open = $state(false);

	const now = $derived(
		s.sortChoices.find((c) => c.value === (s.activeSort?.value ?? s.sortKeys[0]?.id))?.label
	);
</script>

{#if s.sortChoices.length}
	<div class="relative shrink-0">
		<button
			type="button"
			class="vk-control vk-button flex h-(--control) items-center gap-1.5 rounded-md px-2 text-sm
			       hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
			aria-expanded={open}
			data-tip={kit.labels.sort()}
			onclick={() => (open = !open)}
		>
			<Icon icon="sort" />{now ?? kit.labels.sort()}
		</button>
		<Popup
			{open}
			onclose={() => (open = false)}
			align="end"
			label={kit.labels.sort()}
			class="w-60 p-3"
		>
			<SortChoice />
		</Popup>
	</div>
{/if}
