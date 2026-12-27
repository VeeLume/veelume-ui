<script lang="ts">
	/**
	 * The kit's date field — closing the rulebook's standing promise: the
	 * kit owns date/time/number inputs, because a native `<input type="date">`
	 * follows the BROWSER's locale, not the document's, and nothing overrides
	 * that.
	 *
	 * A wrap of bits-ui's `DateField` whose whole job is INJECTION: bits
	 * defaults to `en-US`, so an omitted `locale` silently renders m/d/y and
	 * am/pm inside a German UI — the bug that is live in connect-neo. Here
	 * the formatting locale and `hourCycle` always come from the kit context
	 * and cannot be forgotten, only overridden by changing the context.
	 *
	 * The value boundary is an ISO 8601 date string (`2026-04-05`) — what
	 * the fleet's records actually carry — so no consumer touches
	 * `@internationalized/date` types unless it wants to.
	 *
	 * Typed part by part, or picked from the kit's own calendar.
	 */
	import { DateField } from 'bits-ui';
	import { parseDate, type CalendarDate } from '@internationalized/date';
	import Icon from '../icon/Icon.svelte';
	import Popup from '../popup/Popup.svelte';
	import Calendar from './Calendar.svelte';
	import { getKitContext } from '../context/index.js';
	import { getFieldContext } from './field.js';

	let {
		value = null,
		onchange,
		onleave = undefined,
		id = undefined,
		disabled = false,
		class: klass = ''
	}: {
		/** ISO 8601 date (`YYYY-MM-DD`), or null while unset. */
		value?: string | null;
		/** Receives the next ISO date, or null when cleared/incomplete. */
		onchange: (next: string | null) => void;
		/** The field was left, or a value picked: nothing more is coming. */
		onleave?: () => void;
		id?: string;
		disabled?: boolean;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const field = getFieldContext();
	let open = $state(false);

	const parsed = $derived.by(() => {
		if (!value) return undefined;
		try {
			return parseDate(value);
		} catch {
			return undefined;
		}
	});

	// bits-ui words an empty part in the region's language. It is a word, so it
	// follows the text: "dd" in an English app, whatever its region.
	function shown(part: string, text: string) {
		if (/\d/.test(text)) return text;
		if (part === 'day') return kit.labels.dayPart();
		if (part === 'month') return kit.labels.monthPart();
		return part === 'year' ? kit.labels.yearPart() : text;
	}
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
	<DateField.Root
		value={parsed}
		onValueChange={(v) => onchange(v ? v.toString() : null)}
		locale={kit.formattingLocale}
		hourCycle={kit.hourCycle}
		granularity="day"
		{disabled}
	>
		<DateField.Input
			id={id ?? field?.id}
			aria-describedby={field?.note}
			aria-invalid={field?.invalid || undefined}
			class="flex items-center pl-3 tabular-nums select-none"
		>
			{#snippet children({ segments })}
				{#each segments as { part, value: segValue }, i (part + i)}
					{#if part === 'literal'}
						<DateField.Segment {part} class="px-px text-muted-foreground">
							{segValue}
						</DateField.Segment>
					{:else}
						<DateField.Segment
							{part}
							class="rounded-sm px-0.5 caret-transparent selection:bg-transparent
							       focus:bg-primary focus:text-primary-foreground focus-visible:outline-none
							       not-focus:data-placeholder:text-faint"
						>
							{shown(part, segValue)}
						</DateField.Segment>
					{/if}
				{/each}
			{/snippet}
		</DateField.Input>
	</DateField.Root>
	<button
		type="button"
		{disabled}
		aria-haspopup="dialog"
		aria-expanded={open}
		aria-label={kit.labels.pickDate()}
		data-tip={kit.labels.pickDate()}
		class="ml-auto inline-flex h-full w-(--control) shrink-0 items-center justify-center rounded-r-md
		       text-muted-foreground hover:text-foreground
		       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
		onclick={() => (open = !open)}
	>
		<Icon icon="calendar" />
	</button>
	<Popup {open} onclose={() => (open = false)} label={kit.labels.pickDate()} class="p-2">
		<Calendar
			value={parsed}
			onpick={(next) => {
				open = false;
				if (next !== value) onchange(next);
				onleave?.();
			}}
		/>
	</Popup>
</div>
