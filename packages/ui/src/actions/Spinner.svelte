<script lang="ts">
	/**
	 * Work is running, in an icon's place and at an icon's size, so a button does
	 * not resize when its work starts.
	 */
	import Icon from '../icon/Icon.svelte';

	let { class: klass = '' }: { class?: string } = $props();
</script>

<Icon icon="loading" class="animate-spin {klass}" />
