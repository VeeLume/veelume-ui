<script lang="ts">
	/**
	 * The chips of one record, in their order. With `onremove` each can go, and
	 * with `add` one more can be picked at the end.
	 *
	 * After a removal the keyboard lands on the chip that moved into the gap:
	 * the button that had the focus is gone, and the page would start over.
	 */
	import { tick } from 'svelte';
	import { getKitContext } from '../context/index.js';
	import Select from '../form/Select.svelte';
	import type { SelectOption } from '../form/types.js';
	import Chip from './Chip.svelte';
	import { nextAfterRemoval, type ChipItem } from './types.js';

	let {
		items,
		onremove = undefined,
		add = undefined,
		empty = undefined,
		disabled = false,
		label = undefined,
		class: klass = ''
	}: {
		items: readonly ChipItem[];
		/** Takes the key of the one that goes. */
		onremove?: (key: string) => void;
		/** What can still be added. Leave out what is on the record already; with
		 *  no option left the button goes. */
		add?: { label: string; options: SelectOption[]; onpick: (value: string) => void };
		/** In place of the chips, when there are none and none can be added. */
		empty?: string;
		disabled?: boolean;
		/** Names the group, when no label beside it does. */
		label?: string;
		class?: string;
	} = $props();

	const kit = getKitContext();
	let root = $state<HTMLElement | null>(null);
	const canAdd = $derived(!!add?.options.length && !disabled);

	async function remove(index: number) {
		const key = items[index].key;
		onremove?.(key);
		await tick();
		// A caller that asks first, or refuses, still has it.
		if (items.some((i) => i.key === key)) return;
		const at = nextAfterRemoval(index, items.length);
		const chip = root?.children[at < 0 ? 0 : at];
		chip?.querySelector<HTMLElement>('button:last-of-type')?.focus();
	}
</script>

<div
	bind:this={root}
	role="group"
	aria-label={label}
	class="flex min-w-0 flex-wrap items-center gap-1.5 {klass}"
>
	{#each items as item, i (item.key)}
		<Chip
			label={item.label}
			icon={item.icon}
			href={item.href}
			title={item.title}
			{disabled}
			onremove={onremove ? () => remove(i) : undefined}
		/>
	{:else}
		{#if !canAdd}
			<span class="text-sm text-muted-foreground">{empty ?? kit.labels.noneYet()}</span>
		{/if}
	{/each}
	{#if add && canAdd}
		<Select
			look="chip"
			value=""
			options={add.options}
			placeholder={add.label}
			onchange={add.onpick}
		/>
	{/if}
</div>
