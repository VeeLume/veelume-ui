<script lang="ts">
	import Sheet from '../dialog/Sheet.svelte';
	import Choices from './Choices.svelte';
	import type { Choice } from './types.js';

	let {
		open,
		title,
		choices,
		onclose
	}: { open: boolean; title: string; choices: readonly Choice[]; onclose: () => void } = $props();
</script>

<Sheet {open} {title} {onclose}>
	<Choices {choices} {onclose} />
</Sheet>
