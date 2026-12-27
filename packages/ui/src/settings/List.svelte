<script lang="ts">
	/**
	 * The category list: title bar + one row per category (icon square, label,
	 * description, chevron). Selection is the ROUTE — a row is a link, active
	 * is a path-prefix match — which is what makes back/forward and deep links
	 * work with no state of its own.
	 *
	 * The title bar is a `<Bar>`, so it keeps the height every other bar has.
	 */
	import Icon from '../icon/Icon.svelte';
	import { page } from '$app/state';
	import Bar from '../actions/Bar.svelte';
	import { getKitContext } from '../context/index.js';
	import { getSettingsContext } from './context.js';
	import { isOpen } from './types.js';

	const kit = getKitContext();
	const ctx = getSettingsContext();
</script>

<div class="flex h-full w-full flex-col bg-background" data-region>
	<Bar class="shrink-0 border-b border-border">
		<h1 class="text-base font-semibold">{kit.labels.settings()}</h1>
	</Bar>

	<div class="min-h-0 flex-1 overflow-auto">
		{#each ctx.categories as category (category.id)}
			{@const active = isOpen(page.url, category)}
			<a
				href={category.path}
				class="flex items-center gap-3 border-b border-border px-4 py-3 transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
				class:bg-accent={active}
				aria-current={active ? 'page' : undefined}
			>
				{#if category.icon}
					<span
						class="flex size-(--control) shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"
					>
						<Icon icon={category.icon} size="control" />
					</span>
				{/if}
				<span class="min-w-0 flex-1">
					<span class="block truncate text-sm font-medium">{category.label}</span>
					{#if category.description}
						<span class="block truncate text-xs text-muted-foreground">
							{category.description}
						</span>
					{/if}
				</span>
				<Icon icon="open" class="text-muted-foreground" />
			</a>
		{/each}
	</div>
</div>
