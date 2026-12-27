<script lang="ts">
	/**
	 * A whole small app in the kit's frame, with real addresses: sidebar, bottom
	 * bar, sub pages, an open record. Look at it at every width.
	 */
	import type { Snippet } from 'svelte';
	import { Shell, matchesText, type Found } from '@veelume/ui';
	import { framed } from '$lib/gallery/framed';
	import { groups, settings, suppliers } from '$lib/gallery/workshop';

	const records = (query: string): Found[] =>
		suppliers
			.filter((s) => matchesText(s.name, query))
			.map((s) => ({
				key: s.key,
				label: s.name,
				detail: s.supplies,
				icon: 'company',
				kind: 'Suppliers',
				href: s.href
			}));

	let { children }: { children: Snippet } = $props();
</script>

<div class={framed ? 'h-full' : 'h-full overflow-hidden rounded-lg border border-border'}>
	<Shell.Root
		{groups}
		settings={settings.path}
		foldKey="veelume-ui-demo:frame-sidebar"
		class="h-full"
	>
		<Shell.Rail>
			{#snippet header()}<Shell.Brand name="Workshop" />{/snippet}
			{#snippet footer()}
				<Shell.SettingsFooter />
			{/snippet}
		</Shell.Rail>
		<Shell.Content>
			{@render children()}
			{#snippet bottom()}
				<Shell.BottomBar more={[settings]} hero={false} />
			{/snippet}
		</Shell.Content>
		<Shell.Palette {records} />
	</Shell.Root>
</div>
