<script lang="ts">
	/**
	 * The kit's time field — `DateInput`'s sibling and the other half of the
	 * rulebook promise. Same injection contract: locale and `hourCycle`
	 * arrive from the kit context, so 15:30 in a German UI can never render
	 * as 3:30 PM by omission. `hourCycle` matters MORE here than on dates:
	 * it is derived from the formatting locale, which is how an English UI
	 * with German formatting still gets the 24h clock.
	 *
	 * Value boundary: `HH:MM` (seconds are not a UI concern in any donor).
	 */
	import { TimeField } from 'bits-ui';
	import { parseTime, Time } from '@internationalized/date';
	import Icon from '../icon/Icon.svelte';
	import Popup from '../popup/Popup.svelte';
	import ClockFace from './ClockFace.svelte';
	import { getKitContext } from '../context/index.js';
	import { getFieldContext } from './field.js';

	let {
		value = null,
		onchange,
		onleave = undefined,
		id = undefined,
		disabled = false,
		step = 5,
		class: klass = ''
	}: {
		/** `HH:MM` (24h), or null while unset. */
		value?: string | null;
		/** Receives the next `HH:MM`, or null when cleared/incomplete. */
		onchange: (next: string | null) => void;
		/** The field was left, or a value picked: nothing more is coming. */
		onleave?: () => void;
		id?: string;
		disabled?: boolean;
		/** Minutes a tap on the clock snaps to. Dragging and typing take any. */
		step?: number;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const field = getFieldContext();
	let open = $state(false);

	const parsed = $derived.by(() => {
		if (!value) return undefined;
		try {
			return parseTime(value);
		} catch {
			return undefined;
		}
	});

	const pad = (n: number) => String(n).padStart(2, '0');
</script>

<!-- The panel opens from its button, or with Alt and the down arrow in the field. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="vk-field relative flex h-(--control) w-fit min-w-0 items-center {klass}"
	data-open={open || undefined}
	onfocusout={(e) => {
		if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onleave?.();
	}}
	data-disabled={disabled || undefined}
	onkeydown={(e) => {
		if (e.altKey && e.key === 'ArrowDown' && !disabled) {
			e.preventDefault();
			open = true;
		}
	}}
>
	<TimeField.Root
		value={parsed}
		onValueChange={(v: Time | undefined) => onchange(v ? `${pad(v.hour)}:${pad(v.minute)}` : null)}
		locale={kit.formattingLocale}
		hourCycle={kit.hourCycle}
		granularity="minute"
		{disabled}
	>
		<TimeField.Input
			id={id ?? field?.id}
			aria-describedby={field?.note}
			aria-invalid={field?.invalid || undefined}
			class="flex items-center pl-3 tabular-nums select-none"
		>
			{#snippet children({ segments })}
				{#each segments as { part, value: segValue }, i (part + i)}
					{#if part === 'literal'}
						<TimeField.Segment {part} class="px-px text-muted-foreground">
							{segValue}
						</TimeField.Segment>
					{:else}
						<TimeField.Segment
							{part}
							class="rounded-sm px-0.5 caret-transparent selection:bg-transparent
							       focus:bg-primary focus:text-primary-foreground focus-visible:outline-none
							       not-focus:data-placeholder:text-faint"
						>
							{segValue}
						</TimeField.Segment>
					{/if}
				{/each}
			{/snippet}
		</TimeField.Input>
	</TimeField.Root>
	<button
		type="button"
		{disabled}
		aria-haspopup="dialog"
		aria-expanded={open}
		aria-label={kit.labels.pickTime()}
		data-tip={kit.labels.pickTime()}
		class="ml-auto inline-flex h-full w-(--control) shrink-0 items-center justify-center rounded-r-md
		       text-muted-foreground hover:text-foreground
		       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
		onclick={() => (open = !open)}
	>
		<Icon icon="clock" />
	</button>
	<Popup {open} onclose={() => (open = false)} label={kit.labels.pickTime()} class="p-3">
		<ClockFace
			hour={parsed?.hour ?? null}
			minute={parsed?.minute ?? null}
			{step}
			oncancel={() => (open = false)}
			onpick={(h, m) => {
				open = false;
				onchange(`${pad(h)}:${pad(m)}`);
				onleave?.();
			}}
		/>
	</Popup>
</div>
