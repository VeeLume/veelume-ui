<script lang="ts">
	/**
	 * What the whole page is about, beside its title: a year, an account. A quiet
	 * word that opens the others in a menu under it.
	 *
	 * Not tabs, since a scope's values are data and there is one more every year;
	 * and not `Segmented`, which sets a value and does not take you anywhere.
	 */
	import { DropdownMenu } from 'bits-ui';
	import Icon from '../icon/Icon.svelte';
	import { getKitContext } from '../context/index.js';
	import { backCloses } from '../popup/back.svelte.js';
	import type { Choice, Scope } from './types.js';

	let { scope }: { scope: Scope } = $props();

	const kit = getKitContext();
	const current = $derived(scope.choices.find((c) => c.current));
	const text = $derived(current?.label ?? scope.label);
	const name = $derived(current ? `${scope.label} ${current.label}` : scope.label);

	let open = $state(false);
	backCloses(
		() => open,
		() => (open = false)
	);

	const triggerClass =
		'vk-control flex h-(--control) max-w-full min-w-0 items-center gap-1.5 rounded-sm px-2 text-base ' +
		'text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ' +
		'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';
	const itemClass = (c: Choice) =>
		'flex min-h-(--control) w-full items-center gap-4 rounded-sm px-2 text-left text-sm outline-none ' +
		(c.disabled ? 'opacity-50 ' : '') +
		(c.current ? 'bg-accent font-semibold text-accent-foreground' : 'data-highlighted:bg-muted');
</script>

{#snippet label()}
	<span class="truncate tabular-nums">{text}</span>
	<Icon icon="expand" />
{/snippet}

{#snippet line(c: Choice)}
	<span class="min-w-0 flex-1 truncate">{c.label}</span>
	{#if c.count != null}
		<span class="text-xs font-normal text-muted-foreground tabular-nums">
			{kit.format.number(c.count)}
		</span>
	{/if}
{/snippet}

{#if scope.choices.length < 2}
	<span class="truncate px-2 text-base text-muted-foreground tabular-nums">{text}</span>
{:else}
	<DropdownMenu.Root bind:open>
		<DropdownMenu.Trigger class={triggerClass} aria-label={name}>
			{@render label()}
		</DropdownMenu.Trigger>
		{#if open}
			<DropdownMenu.Portal>
				<DropdownMenu.Content
					align="start"
					sideOffset={4}
					aria-label={scope.label}
					class="z-50 max-h-(--bits-dropdown-menu-content-available-height) min-w-40 overflow-y-auto
					       rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md
					       outline-none"
				>
					{#each scope.choices as c (c.key)}
						<DropdownMenu.Item disabled={c.disabled} onSelect={() => c.onpick?.()}>
							{#snippet child({ props })}
								{#if c.href && !c.disabled}
									<a
										{...props}
										href={c.href}
										class={itemClass(c)}
										aria-current={c.current ? 'page' : undefined}>{@render line(c)}</a
									>
								{:else}
									<div
										{...props}
										class={itemClass(c)}
										aria-current={c.current ? 'true' : undefined}
									>
										{@render line(c)}
									</div>
								{/if}
							{/snippet}
						</DropdownMenu.Item>
					{/each}
				</DropdownMenu.Content>
			</DropdownMenu.Portal>
		{/if}
	</DropdownMenu.Root>
{/if}
