<script lang="ts">
	/**
	 * A handful of mutually exclusive values where every option stays visible
	 * (theme, density, locale) — stibu's settings pages and the demo derived
	 * the same control independently, which is what promoted it.
	 *
	 * For values that grow past a handful, that is a `select` field, not a
	 * wider Segmented. Options reuse `SelectOption` on purpose: switching a
	 * field between the two is a data edit, not a reshape.
	 *
	 * An option with a `tone` renders its selected state in that tone (the
	 * badge's tint, so a status here and a status in a list read the same)
	 * instead of the accent's.
	 *
	 * The track is an outline without a ground of its own: a dark one is the first
	 * thing seen on a page or a card, before what is chosen in it.
	 *
	 * An `icon` stands before its label. `iconsOnly` drops the words where the icons
	 * are known, as for a list and a table: the label is then the tooltip.
	 */
	import Icon from '../icon/Icon.svelte';
	import { tintOf } from '../theme/tones.js';
	import { getFieldContext } from './field.js';
	import type { SelectOption } from './types.js';

	let {
		options,
		value,
		onchange,
		label,
		iconsOnly = false,
		disabled = false,
		class: klass = ''
	}: {
		options: readonly SelectOption[];
		value: string;
		/** Receives the selected option's value. */
		onchange: (value: string) => void;
		/** What is chosen here, for a reader who does not see the caption beside it. */
		label?: string;
		/** Every option needs an icon then. */
		iconsOnly?: boolean;
		disabled?: boolean;
		class?: string;
	} = $props();

	const field = getFieldContext();
</script>

<div
	class="vk-control inline-flex {iconsOnly
		? 'h-(--control)'
		: 'min-h-(--control)'} w-fit max-w-full items-stretch gap-0.5 rounded-md border border-border p-0.5 {klass}"
	role="group"
	id={field?.id}
	aria-label={label ?? field?.label}
	aria-describedby={field?.note}
>
	{#each options as option (option.value)}
		{@const selected = value === option.value}
		{@const toned = selected && option.tone ? tintOf(option.tone).class : ''}
		<button
			type="button"
			{disabled}
			aria-pressed={selected}
			aria-label={iconsOnly ? option.label : undefined}
			data-tip={iconsOnly ? option.label : undefined}
			class="inline-flex items-center justify-center gap-1.5 rounded-sm text-sm {iconsOnly
				? 'aspect-square'
				: 'px-3'} font-medium transition-colors
			       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none
			       disabled:opacity-50 {toned}"
			class:bg-accent={selected && !option.tone}
			class:text-primary={selected && !option.tone}
			class:text-muted-foreground={!selected}
			class:hover:text-foreground={!selected && !disabled}
			onclick={() => onchange(option.value)}
		>
			{#if option.icon}
				<Icon icon={option.icon} weight={selected ? 'fill' : 'regular'} />
			{/if}
			{#if !iconsOnly}{option.label}{/if}
		</button>
	{/each}
</div>
