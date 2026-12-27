<script lang="ts">
	/**
	 * The pane toggles' icon, solid while its pane is open. One component because
	 * the list's toggle and the supporting pane's are the same control mirrored.
	 */
	import Icon from '../icon/Icon.svelte';

	let { side, open }: { side: 'left' | 'right'; open: boolean } = $props();
</script>

<Icon
	icon="sidebar"
	size="control"
	weight={open ? 'fill' : 'regular'}
	class={side === 'right' ? '-scale-x-100' : ''}
/>
