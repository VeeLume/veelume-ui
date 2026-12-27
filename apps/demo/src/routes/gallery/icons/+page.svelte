<script lang="ts">
	import { Button, Icon, iconMeanings, type IconName } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import Own from './Own.svelte';

	const names = Object.keys(iconMeanings) as IconName[];
</script>

<Page
	title="Icons"
	intro="Named by what they mean, drawn with Phosphor. An app says delete and gets the bin; what only that app has, it passes as its own component."
>
	<Case title="Every meaning" note="Regular, and solid for the selected place and for a status.">
		<div class="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-x-4 gap-y-2">
			{#each names as name (name)}
				<div class="flex min-w-0 items-center gap-2 text-xs">
					<Icon icon={name} size={20} />
					<Icon icon={name} size={20} weight="fill" class="text-muted-foreground" />
					<span class="truncate">{name}</span>
				</div>
			{/each}
		</div>
	</Case>

	<Case
		title="Two sizes"
		note="Beside text 16 pixels in both sizes. Alone in a button or in navigation 20, and 16 when compact."
	>
		<div class="flex flex-wrap items-center gap-4 text-sm">
			<span class="flex items-center gap-2"><Icon icon="calendar" /> Beside text</span>
			<Button size="icon" variant="ghost" title="Refresh"
				><Icon icon="refresh" size="control" /></Button
			>
			<Button><Icon icon="add" /> In a button</Button>
		</div>
	</Case>

	<Case title="An app's own icon" note="Any component. It takes the size of the place it is in.">
		<div class="flex items-center gap-4 text-sm">
			<span class="flex items-center gap-2"><Icon icon={Own} /> Beside text</span>
			<Icon icon={Own} size="control" label="A bookshelf" />
			<Icon icon={Own} size={32} />
		</div>
	</Case>
</Page>
