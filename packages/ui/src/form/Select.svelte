<script lang="ts">
	/**
	 * One value from a list that outgrew `Segmented` — a field's trigger and
	 * a list the kit draws itself on `Popup`, never the platform's dropdown:
	 * the OS draws a native `<select>`'s open list, so it cannot carry the
	 * app's type, its groups render differently per platform, and it has no
	 * search. Starlume's mockup compared both side by side and kept this.
	 *
	 * - Options are `SelectOption`, as `Segmented`'s: switching a field
	 *   between the two stays a data edit. An option's `group` puts it under
	 *   a header (groups in order of first appearance). `meter` (0–1, in
	 *   its `tone`) and `detail` add a figure at the option's end, for
	 *   choices a score ranks; the trigger shows the label alone.
	 * - A search field appears from `searchFrom` options (12): past that,
	 *   scanning a list is slower than typing two letters of it. Below it,
	 *   typing jumps to the first option starting with what was typed.
	 * - The whole trigger opens the list — text and chevron are one hit
	 *   area, never a lone chevron.
	 * - Keyboard: ↓ ↑ Enter Space open the list from the trigger; in it ↓ ↑
	 *   Home End move, Enter picks, Escape (Popup's) and Tab close. The
	 *   current value is marked and is where the keyboard starts.
	 * - `look="chip"` is the way to add one more at the end of `Chips`: small,
	 *   with a plus, naming what it adds.
	 * - Stateless like `Switch`: renders `value`, reports the picked value.
	 */
	import { tick } from 'svelte';
	import Icon from '../icon/Icon.svelte';
	import Popup from '../popup/Popup.svelte';
	import { getFieldContext } from './field.js';
	import { grouped, matching } from './options.js';
	import OptionList from './OptionList.svelte';
	import SearchField from './SearchField.svelte';
	import type { SelectOption } from './types.js';
	import { scrollToElement } from '../scroll/index.js';

	let {
		options,
		value,
		onchange,
		label = undefined,
		id = undefined,
		disabled = false,
		placeholder = '',
		searchFrom = 12,
		look = 'field',
		class: klass = ''
	}: {
		options: readonly SelectOption[];
		value: string;
		/** Receives the picked option's value. */
		onchange: (value: string) => void;
		/** Accessible name, when no visible label names the field. */
		label?: string;
		id?: string;
		disabled?: boolean;
		/** Shown while `value` matches no option. */
		placeholder?: string;
		/** The option count from which the list carries a search field. */
		searchFrom?: number;
		look?: 'field' | 'chip';
		class?: string;
	} = $props();

	const field = getFieldContext();
	const uid = $props.id();

	let open = $state(false);
	let query = $state('');
	let active = $state(-1);
	let trigger = $state<HTMLButtonElement | null>(null);
	let listEl = $state<HTMLElement | null>(null);
	let searchEl = $state<HTMLInputElement | null>(null);

	const current = $derived(options.find((o) => o.value === value) ?? null);
	const searchable = $derived(options.length >= searchFrom);
	const groups = $derived(grouped(matching(options, query)));
	/** In the order they are shown, which the groups decide. */
	const shown = $derived(groups.flatMap((g) => g.items.map((i) => i.option)));
	const optionId = (i: number) => `${uid}-list-${i}`;

	async function show() {
		if (disabled || open) return;
		query = '';
		open = true;
		active = Math.max(
			0,
			shown.findIndex((o) => o.value === value)
		);
		await tick();
		focusWhenShown();
	}
	// Popup keeps its panel invisible until floating-ui has placed it, and
	// an invisible element takes no focus — so retry until it does. A
	// timeout beside the frame: a hidden document never fires rAF.
	function focusWhenShown(tries = 20) {
		const el = searchable ? searchEl : listEl;
		if (!open || !el) return;
		el.focus({ preventScroll: true });
		if (document.activeElement === el) {
			scrollToActive();
			return;
		}
		if (tries <= 0) return;
		let done = false;
		const again = () => {
			if (done) return;
			done = true;
			focusWhenShown(tries - 1);
		};
		requestAnimationFrame(again);
		setTimeout(again, 16);
	}
	function close(refocus = true) {
		open = false;
		if (refocus) trigger?.focus();
	}
	function pick(o: SelectOption) {
		close();
		if (o.value !== value) onchange(o.value);
	}
	async function scrollToActive() {
		await tick();
		const option = listEl?.querySelector(`#${CSS.escape(optionId(active))}`);
		if (option) scrollToElement(option, { move: 'jump' });
	}
	function move(to: number) {
		if (!shown.length) return;
		active = Math.max(0, Math.min(shown.length - 1, to));
		scrollToActive();
	}

	let typed = '';
	let typedAt = 0;
	function onListKey(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') move(active + 1);
		else if (e.key === 'ArrowUp') move(active - 1);
		else if (e.key === 'Home') move(0);
		else if (e.key === 'End') move(shown.length - 1);
		else if (e.key === 'Enter') {
			if (shown[active]) pick(shown[active]);
		} else if (e.key === 'Tab') {
			close(false);
			return;
		} else if (!searchable && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
			// Typeahead: letters typed in quick succession spell a prefix.
			const now = Date.now();
			typed = now - typedAt < 700 ? typed + e.key.toLowerCase() : e.key.toLowerCase();
			typedAt = now;
			const at = shown.findIndex((o) => o.label.toLowerCase().startsWith(typed));
			if (at >= 0) move(at);
		} else return;
		e.preventDefault();
	}
	function onTriggerKey(e: KeyboardEvent) {
		if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
			e.preventDefault();
			show();
		}
	}
</script>

<span class="relative inline-flex max-w-full {klass}">
	<button
		bind:this={trigger}
		type="button"
		id={id ?? field?.id}
		{disabled}
		data-invalid={field?.invalid || undefined}
		aria-describedby={field?.note}
		data-open={open || undefined}
		aria-haspopup="listbox"
		aria-expanded={open}
		aria-controls={open ? `${uid}-list` : undefined}
		aria-label={label ? `${label}: ${current?.label ?? placeholder}` : undefined}
		class="inline-flex w-full max-w-full items-center text-sm transition-colors
		       {look === 'chip'
			? `vk-chip h-(--chip) gap-1.5 rounded-sm border bg-card pr-2.5 pl-2 text-muted-foreground hover:bg-muted hover:text-foreground ${open ? 'border-primary' : 'border-outline'}`
			: 'vk-field h-(--control) min-w-28 justify-between gap-3 pr-2.5 pl-3'}
		       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none
		       disabled:cursor-default {look === 'chip' ? 'disabled:opacity-50' : ''}"
		onclick={() => (open ? close() : show())}
		onkeydown={onTriggerKey}
	>
		{#if look === 'chip'}<Icon icon="add" />{/if}
		<span class="truncate" class:text-muted-foreground={!current}
			>{current?.label ?? placeholder}</span
		>
		{#if look === 'field'}
			<Icon
				icon="expand"
				class="transition-transform {open ? 'rotate-180 text-primary' : 'text-muted-foreground'}"
			/>
		{/if}
	</button>
	<Popup
		{open}
		onclose={() => close()}
		label={label ?? current?.label}
		class="w-max max-w-96 min-w-48 p-1"
	>
		{#if searchable}
			<!-- On the panel's own ground and over its padding, so options pass under
			     it unseen instead of showing around the field. -->
			<div class="sticky -top-1 z-10 -m-1 mb-0 bg-popover p-1 pb-1.5">
				<SearchField
					bind:element={searchEl}
					value={query}
					role="combobox"
					aria-expanded={true}
					aria-controls="{uid}-list"
					aria-activedescendant={shown[active] ? optionId(active) : undefined}
					onsearch={(q) => {
						query = q;
						active = 0;
					}}
					onkeydown={onListKey}
				/>
			</div>
		{/if}
		<!-- Without a search field the keys arrive at the list itself. -->
		<OptionList
			bind:element={listEl}
			id="{uid}-list"
			{groups}
			{value}
			{active}
			{label}
			onkeydown={searchable ? undefined : onListKey}
			onpick={pick}
			onactive={(i) => (active = i)}
		/>
	</Popup>
</span>
