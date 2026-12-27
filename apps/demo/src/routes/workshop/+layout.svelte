<script lang="ts">
	/**
	 * The example app: a small furniture workshop, with a sidebar of its own. It shows
	 * whether the kit's parts work out together, so nothing under here styles anything.
	 */
	import type { Snippet } from 'svelte';
	import { Notify, OfflineStrip, Shell, getKitContext } from '@veelume/ui';
	import SetUp from '$lib/workshop/SetUp.svelte';
	import { JOBS, begun, house, user } from '$lib/workshop/house.svelte';
	import {
		findRecords,
		groups,
		settingsItem,
		settingsPages,
		settingsRoot
	} from '$lib/workshop/nav';

	let { children }: { children: Snippet } = $props();
	const kit = getKitContext();
</script>

<Shell.Root {groups} settings={settingsRoot} foldKey="veelume-ui-demo:workshop-sidebar">
	<Shell.Rail>
		{#snippet header()}<Shell.Brand name={house.now.name} />{/snippet}
		{#snippet footer()}
			<Shell.AccountFooter name={user.name} detail={JOBS[user.name]} href="{settingsRoot}/you" />
		{/snippet}
	</Shell.Rail>
	<Shell.Content>
		{#snippet banner()}<OfflineStrip />{/snippet}
		{#snippet bottom()}<Shell.BottomBar more={[settingsItem]} hero={false} />{/snippet}
		{@render children()}
	</Shell.Content>
	<Shell.Palette records={(query) => findRecords(query, kit.format)} pages={settingsPages} />
</Shell.Root>
<Notify.Toasts />
{#if !begun.value}<SetUp open onclose={() => {}} />{/if}
