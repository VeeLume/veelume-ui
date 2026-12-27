<script lang="ts">
	/** Try again, small enough to stand in a line. */
	import TextButton from '../actions/TextButton.svelte';
	import { getKitContext } from '../context/index.js';

	let { onclick }: { onclick: () => void } = $props();

	const kit = getKitContext();
</script>

<TextButton {onclick}>{kit.labels.retry()}</TextButton>
