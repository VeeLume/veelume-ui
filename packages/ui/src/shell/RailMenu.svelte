<script lang="ts">
	/**
	 * A section with sub pages in a folded sidebar: its icon opens them in a small
	 * menu, since there is no room to list them under it.
	 */
	import { DropdownMenu } from 'bits-ui';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import Amount from './Amount.svelte';
	import { backCloses } from '../popup/back.svelte.js';
	import type { NavItem } from './types.js';

	let {
		section,
		active,
		current
	}: {
		section: NavItem;
		/** The user is somewhere in this section. */
		active: boolean;
		/** The sub page they are on. */
		current: NavItem | null;
	} = $props();

	const kit = getKitContext();

	// Gated for the reason `ActionMenu` gives: closed means gone.
	let open = $state(false);
	backCloses(
		() => open,
		() => (open = false)
	);
</script>

<DropdownMenu.Root bind:open>
	<DropdownMenu.Trigger
		class="relative flex size-(--control) shrink-0 items-center justify-center rounded-sm transition-colors
		       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none {active
			? 'bg-accent text-accent-foreground'
			: 'text-muted-foreground hover:bg-muted'}"
		aria-label={section.label}
		data-tip={section.label}
	>
		{#if section.icon}
			<Icon icon={section.icon} size="control" weight={active ? 'fill' : 'regular'} />
		{/if}
		<Amount item={section} corner />
	</DropdownMenu.Trigger>

	{#if open}
		<DropdownMenu.Portal>
			<DropdownMenu.Content
				side="right"
				align="start"
				sideOffset={8}
				class="z-50 min-w-48 rounded-md border border-border bg-popover p-1 text-popover-foreground
				       shadow-md outline-none"
			>
				<DropdownMenu.Group>
					<DropdownMenu.GroupHeading class="px-2 py-1.5 text-xs font-medium text-muted-foreground">
						{section.label}
					</DropdownMenu.GroupHeading>
					{#each section.pages ?? [] as p (p.path)}
						{@const count = p.count?.()}
						<DropdownMenu.Item>
							{#snippet child({ props })}
								<a
									{...props}
									href={p.path}
									aria-current={p === current ? 'page' : undefined}
									class="flex min-h-(--control) items-center gap-4 rounded-sm px-2 text-sm
									       outline-none {p === current
										? 'bg-accent font-semibold text-accent-foreground'
										: 'data-highlighted:bg-muted'}"
								>
									<span class="flex-1">{p.label}</span>
									{#if count != null}
										<span class="text-xs font-normal text-muted-foreground tabular-nums">
											{kit.format.number(count)}
										</span>
									{/if}
								</a>
							{/snippet}
						</DropdownMenu.Item>
					{/each}
				</DropdownMenu.Group>
			</DropdownMenu.Content>
		</DropdownMenu.Portal>
	{/if}
</DropdownMenu.Root>
