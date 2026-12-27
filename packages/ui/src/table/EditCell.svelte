<script lang="ts" generics="R">
	/**
	 * A value typed over where it stands. It looks like the text around it until the
	 * pointer or the focus is on it, so a table of them still reads as a table.
	 *
	 * Enter keeps it and goes down the column, Tab keeps it and goes on along the row,
	 * Escape puts back what was there. Tab does not come here from outside: the table
	 * is one stop, and F2 on a row edits it. A dot marks what is not stored yet; what could not be
	 * stored stays, and says why. Internal.
	 */
	import { tick } from 'svelte';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import { editNumber, readNumber, showNumber } from '../form/number.js';
	import { asKitError, causeOf } from '../state/types.js';
	import { NO_VALUE, cellOf, type Column } from './types.js';

	let { column, row, right }: { column: Column<R>; row: R; right: boolean } = $props();

	const uid = $props.id();

	const kit = getKitContext();

	const value = $derived(column.value(row));
	const numeric = $derived(column.kind ? column.kind !== 'text' : typeof value === 'number');
	const look = $derived(
		column.kind === 'percent' || column.kind === 'change'
			? { format: { style: 'percent' as const } }
			: {}
	);
	const locale = $derived(kit.formattingLocale);

	/** What is typed. Gone once it is stored. */
	let typed = $state<string | null>(null);
	let focused = $state(false);
	let storing = $state(false);
	let why = $state<string | null>(null);

	const plain = $derived(
		numeric ? editNumber((value as number | null) ?? null, locale, look) : String(value ?? '')
	);
	const shown = $derived(cellOf(column, row, kit.format, kit.labels));
	const changed = $derived(typed !== null && typed !== plain);

	async function store() {
		focused = false;
		const text = typed;
		if (text === null || storing) return;
		if (text === plain) {
			typed = null;
			why = null;
			return;
		}
		const next = numeric ? readNumber(text, locale, look) : text.trim() || null;
		if (next === undefined) {
			why = kit.labels.notANumber({ example: showNumber(1234.5, locale) });
			return;
		}
		storing = true;
		why = null;
		try {
			await column.edit?.(row, next);
			await tick();
			// Typed on meanwhile: that is not stored yet.
			if (typed === text) typed = null;
		} catch (error) {
			const { text: cause, details } = causeOf(asKitError(error), kit.labels);
			why = [kit.labels.saveFailed(), cause ?? details].filter(Boolean).join('. ');
		} finally {
			storing = false;
		}
	}

	function key(e: KeyboardEvent) {
		const input = e.currentTarget as HTMLInputElement;
		if (e.key === 'Enter' && !e.isComposing) {
			e.preventDefault();
			const all = [
				...(input
					.closest('[role=table]')
					?.querySelectorAll<HTMLInputElement>(`input[data-column="${CSS.escape(column.id)}"]`) ??
					[])
			];
			const below = all[all.indexOf(input) + (e.shiftKey ? -1 : 1)];
			if (below) below.focus();
			else void store();
		} else if (e.key === 'Tab') {
			const all = [
				...(input
					.closest('[role=table]')
					?.querySelectorAll<HTMLInputElement>('input[data-column]') ?? [])
			];
			const next = all[all.indexOf(input) + (e.shiftKey ? -1 : 1)];
			if (!next) return;
			e.preventDefault();
			next.focus();
		} else if (e.key === 'Escape' && (changed || why)) {
			e.preventDefault();
			e.stopPropagation();
			typed = plain;
			why = null;
		}
	}
</script>

<span class="relative z-1 -mx-1.5 flex min-w-0 flex-1 items-center">
	<input
		type="text"
		inputmode={numeric ? 'decimal' : undefined}
		autocomplete="off"
		tabindex="-1"
		data-column={column.id}
		aria-label={column.label}
		aria-invalid={why ? true : undefined}
		data-tip={why ?? undefined}
		aria-describedby={why ? `${uid}-why` : undefined}
		class="h-[calc(var(--control)-4px)] w-full min-w-0 rounded-sm border bg-transparent px-1.5 text-inherit outline-none
		       hover:border-input focus:border-primary focus:bg-field {right ? 'text-right' : ''} {why
			? 'border-destructive'
			: 'border-transparent'} placeholder:text-muted-foreground"
		placeholder={focused ? undefined : NO_VALUE}
		value={typed ?? (focused || shown.missing ? plain : shown.text)}
		onfocus={(e) => {
			const input = e.currentTarget;
			focused = true;
			typed ??= plain;
			void tick().then(() => input.select());
		}}
		oninput={(e) => (typed = e.currentTarget.value)}
		onblur={() => void store()}
		onkeydown={key}
	/>
	{#if why}
		<span id="{uid}-why" class="sr-only">{why}</span>
		<Icon icon="failed" weight="fill" class="absolute -right-2 text-destructive" />
	{:else if changed || storing}
		<span
			class="absolute top-1 right-0 size-1.5 rounded-full bg-primary"
			data-tip={kit.labels.unsaved()}
		></span>
	{/if}
</span>
