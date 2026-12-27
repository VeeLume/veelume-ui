<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Settings } from '@veelume/ui';
	import { settingsPages, settingsRoot } from '$lib/workshop/nav';

	let { children }: { children: Snippet } = $props();
</script>

<Settings.Root categories={settingsPages} root={settingsRoot}>{@render children()}</Settings.Root>
