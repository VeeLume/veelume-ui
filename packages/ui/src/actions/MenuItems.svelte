<script lang="ts">
	/** The items of a menu, whatever opened it. Internal. */
	import { DropdownMenu } from 'bits-ui';
	import Icon from '../icon/Icon.svelte';
	import Keys from '../keys/Keys.svelte';
	import Spinner from './Spinner.svelte';
	import { arranged, type Action } from './types.js';

	let { actions, onrun }: { actions: readonly Action[]; onrun: (action: Action) => void } =
		$props();

	const menu = $derived(arranged(actions));
	const item = (a: Action) =>
		'flex min-h-(--control) cursor-pointer items-center gap-2.5 rounded-sm px-2.5 text-sm outline-none ' +
		'select-none data-disabled:pointer-events-none data-disabled:opacity-50 ' +
		(a.destructive
			? 'text-destructive data-highlighted:bg-destructive-tint'
			: 'data-highlighted:bg-muted');
</script>

{#snippet body(a: Action)}
	{#if a.busy}
		<Spinner />
	{:else if menu.icons && a.icon}
		<Icon icon={a.icon} />
	{/if}
	<span class="min-w-0 flex-1 truncate">{a.label}</span>
	{#if a.shortcut}<Keys keys={a.shortcut.keys} class="pl-4 text-muted-foreground" />{/if}
{/snippet}

{#each menu.groups as group, i (i)}
	{#if i}<DropdownMenu.Separator class="my-1 h-px bg-border" />{/if}
	{#each group as a (a.label)}
		{@const disabled = a.disabled || a.busy}
		{#if a.href && !disabled}
			<DropdownMenu.Item>
				{#snippet child({ props })}
					<a {...props} href={a.href} class={item(a)} onclick={() => void a.onclick?.()}
						>{@render body(a)}</a
					>
				{/snippet}
			</DropdownMenu.Item>
		{:else}
			<DropdownMenu.Item {disabled} onSelect={() => onrun(a)} class={item(a)}>
				{@render body(a)}
			</DropdownMenu.Item>
		{/if}
	{/each}
{/each}
