<script lang="ts">
	import { Page, AppShell, PageHeader, Placeholder, Shell } from '@veelume/ui';
	import { framed } from '$lib/gallery/framed';
	import { groups, settings } from '$lib/gallery/workshop';
</script>

<!-- The whole window is its own, so it is cut to the gallery's area here. -->
<div
	class={framed
		? 'h-full'
		: 'h-full overflow-hidden rounded-lg border border-border [&>div]:h-full'}
>
	<AppShell
		{groups}
		settings={settings.path}
		activePath={groups[0].items[1].path}
		more={[settings]}
	>
		{#snippet railHeader({ showLabels })}
			{#if showLabels}<span class="w-full truncate px-2 text-sm font-semibold">Workshop</span>{/if}
		{/snippet}
		{#snippet railFooter()}<Shell.SettingsFooter />{/snippet}
		<Page>
			<PageHeader title="Orders" />
			<Placeholder>The usual arrangement in one part. The links lead to the page frame.</Placeholder
			>
		</Page>
	</AppShell>
</div>
