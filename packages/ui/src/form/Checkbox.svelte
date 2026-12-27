<script lang="ts">
	/**
	 * Yes or no as part of something that is saved together, or one of several to
	 * tick. What takes effect at once is a `Switch`.
	 *
	 * Stateless like the switch: shows `checked`, reports the next value.
	 */
	import { getFieldContext } from './field.js';

	let {
		checked = false,
		partly = false,
		label,
		hideLabel = false,
		hint = undefined,
		disabled = false,
		id = undefined,
		onchange = undefined,
		class: klass = ''
	}: {
		checked?: boolean;
		/** Some of what it stands for is ticked, as over a group. */
		partly?: boolean;
		label: string;
		/** For a box whose row already says what it ticks. */
		hideLabel?: boolean;
		hint?: string;
		disabled?: boolean;
		id?: string;
		onchange?: (next: boolean) => void;
		class?: string;
	} = $props();

	const field = getFieldContext();
	let box = $state<HTMLInputElement | null>(null);

	// The browser flips the box before anyone agreed to it.
	function change() {
		const next = !checked;
		if (box) box.checked = checked;
		onchange?.(next);
	}
</script>

<label
	class="flex w-fit max-w-full items-start gap-2 text-sm {disabled
		? 'text-muted-foreground'
		: 'cursor-pointer'} {klass}"
>
	<span class="flex h-[1lh] items-center">
		<input
			bind:this={box}
			type="checkbox"
			class="vk-check"
			id={id ?? field?.id}
			{checked}
			indeterminate={partly && !checked}
			{disabled}
			aria-label={hideLabel ? label : undefined}
			aria-invalid={field?.invalid || undefined}
			aria-describedby={field?.note}
			onchange={change}
		/>
	</span>
	{#if !hideLabel}
		<span class="min-w-0 wrap-break-word">
			{label}
			{#if hint}<span class="block text-xs text-muted-foreground">{hint}</span>{/if}
		</span>
	{/if}
</label>
