<script lang="ts">
	/**
	 * A labelled one-of-many choice, rendered as radios.
	 *
	 * ⚑ Radios, not `Segmented`, when the choice lives in a PANEL: `Segmented`
	 * is for a handful of options that stay visible in a bar, and putting one
	 * beside a radio list makes two equivalent choices look like different kinds
	 * of thing. Options are `SelectOption` either way, so moving a choice
	 * between the two is a data edit. An option's `detail` stands at its end.
	 */
	import type { SelectOption } from './types.js';

	let {
		label = undefined,
		options,
		value,
		onchange,
		disabled = false,
		class: klass = ''
	}: {
		/** Omit inside a panel that already names the group. */
		label?: string;
		options: readonly SelectOption[];
		value: string;
		onchange: (value: string) => void;
		disabled?: boolean;
		class?: string;
	} = $props();

	const uid = $props.id();
</script>

<div class={klass} role="radiogroup" aria-labelledby={label ? `${uid}-label` : undefined}>
	{#if label}
		<div id="{uid}-label" class="mb-1 text-xs font-medium text-muted-foreground">{label}</div>
	{/if}
	{#each options as opt (opt.value)}
		<label
			class="flex items-center gap-2 py-1 text-sm {disabled
				? 'text-muted-foreground'
				: 'cursor-pointer'}"
		>
			<input
				type="radio"
				class="vk-check"
				name={uid}
				checked={value === opt.value}
				{disabled}
				onchange={() => onchange(opt.value)}
			/>
			<span class="min-w-0 flex-1 wrap-break-word">{opt.label}</span>
			{#if opt.detail}
				<span class="shrink-0 text-xs text-muted-foreground tabular-nums">{opt.detail}</span>
			{/if}
		</label>
	{/each}
</div>
