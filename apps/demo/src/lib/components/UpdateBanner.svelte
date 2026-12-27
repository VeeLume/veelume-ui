<script lang="ts">
	import { Strip, getKitContext } from '@veelume/ui';
	import { updater } from '$lib/stores/updater.svelte';

	const kit = getKitContext();
</script>

{#if updater.available}
	<Strip
		tone={updater.error ? 'destructive' : 'info'}
		action={{
			label: 'Install and restart',
			busy: updater.installing,
			onclick: () => updater.installAndRelaunch()
		}}
		onclose={updater.installing ? undefined : () => updater.dismiss()}
	>
		{#if updater.error}
			Version {updater.available.version} could not be installed.
		{:else if updater.installing}
			Version {updater.available.version} is being downloaded, {kit.format.number(
				Math.round(updater.progress * 100)
			)} % done.
		{:else}
			Version {updater.available.version} is available.
		{/if}
	</Strip>
{/if}
