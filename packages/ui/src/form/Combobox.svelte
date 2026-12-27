<script lang="ts">
	/**
	 * One value found by typing into the field itself: in a list the app holds
	 * (`options`), or on a server (`search`). For a few options that are read
	 * rather than typed there is `Select`.
	 *
	 * - A held list opens on a click or an arrow key and shows its groups. Focus
	 *   from code opens nothing, so a page can start in this field without
	 *   covering itself.
	 * - An option's `code` is found first. Typing one in full and pressing Enter
	 *   picks it without reading the list.
	 * - A server is asked after a pause, from `searchFrom` letters. While it looks,
	 *   the last hits stay. A search that failed says so and can be tried again.
	 * - Leaving without a pick puts back what was there. Emptying the field and
	 *   leaving it clears the value.
	 */
	import Spinner from '../actions/Spinner.svelte';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import Popup from '../popup/Popup.svelte';
	import Retry from '../state/Retry.svelte';
	import { getFieldContext } from './field.js';
	import { createLookup } from './lookup.svelte.js';
	import { fold, grouped, matching } from './options.js';
	import OptionList from './OptionList.svelte';
	import type { SelectOption } from './types.js';
	import { scrollToElement } from '../scroll/index.js';

	let {
		value,
		onchange,
		options = undefined,
		search = undefined,
		shown = undefined,
		searchFrom = 2,
		placeholder = '',
		label = undefined,
		id = undefined,
		disabled = false,
		required = false,
		invalid = false,
		class: klass = ''
	}: {
		/** Empty when nothing is picked. */
		value: string;
		/** The picked value, empty when cleared, and its option. */
		onchange: (value: string, option: SelectOption | null) => void;
		options?: readonly SelectOption[];
		search?: (query: string) => Promise<readonly SelectOption[]>;
		/** With `search`: the value in words, before anything was searched. */
		shown?: string | null;
		searchFrom?: number;
		placeholder?: string;
		/** Accessible name, when no visible label names the field. */
		label?: string;
		id?: string;
		disabled?: boolean;
		/** Cannot be emptied: leaving it empty puts the value back. */
		required?: boolean;
		/** Inside a Field its error does this. */
		invalid?: boolean;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const field = getFieldContext();
	const uid = $props.id();

	/** What is typed, null while the field shows its value. */
	let typed = $state<string | null>(null);
	let open = $state(false);
	let active = $state(-1);
	let input = $state<HTMLInputElement | null>(null);
	let width = $state(0);
	let picked = $state.raw<SelectOption | null>(null);

	const lookup = createLookup((q: string) => search?.(q) ?? Promise.resolve([]), {
		get from() {
			return searchFrom;
		}
	});

	const current = $derived(
		options?.find((o) => o.value === value) ?? (picked?.value === value ? picked : null)
	);
	const inWords = $derived.by(() => {
		if (!value) return '';
		if (current) return [current.code, current.label].filter(Boolean).join(' ');
		return shown || value;
	});
	const hits = $derived(search ? lookup.hits : matching(options ?? [], typed ?? ''));
	const groups = $derived(grouped(hits));
	/** In the order they are shown, which the groups decide. */
	const flat = $derived(groups.flatMap((g) => g.items.map((i) => i.option)));
	const empty = $derived.by(() => {
		if (!search) return undefined;
		if (lookup.state === 'waiting') return kit.labels.typeToSearch();
		return lookup.state === 'searching' ? kit.labels.searching() : undefined;
	});

	function show() {
		if (open || disabled) return;
		open = true;
		active = flat.findIndex((o) => o.value === value);
		reveal();
	}
	function hide() {
		open = false;
		active = -1;
		lookup.stop();
	}
	function reveal() {
		requestAnimationFrame(() => {
			const option = document.getElementById(`${uid}-list-${active}`);
			if (option) scrollToElement(option, { move: 'jump' });
		});
	}
	function type(text: string) {
		typed = text;
		open = true;
		if (search) lookup.ask(text);
		active = text.trim() ? 0 : -1;
	}
	function pick(o: SelectOption) {
		picked = o;
		typed = null;
		hide();
		if (o.value !== value) onchange(o.value, o);
	}
	function clear() {
		picked = null;
		typed = null;
		hide();
		if (value) onchange('', null);
	}
	function leave() {
		if (typed !== null && !typed.trim() && !required) clear();
		typed = null;
		hide();
	}
	function move(by: number) {
		if (!open) return show();
		if (!flat.length) return;
		active = Math.max(0, Math.min(flat.length - 1, active + by));
		reveal();
	}
	function onkeydown(e: KeyboardEvent) {
		if (e.isComposing) return;
		if (e.key === 'ArrowDown') move(1);
		else if (e.key === 'ArrowUp') move(-1);
		else if (e.key === 'Enter' && (open || typed !== null)) {
			const exact = flat.find((o) => o.code && fold(o.code) === fold(typed?.trim() ?? ''));
			const o = exact ?? flat[active];
			if (o) pick(o);
		} else if (e.key === 'Escape' && (open || typed !== null)) {
			e.stopPropagation();
			typed = null;
			hide();
		} else return;
		e.preventDefault();
	}
</script>

<div class="relative min-w-0 {klass}" bind:clientWidth={width} style:--anchor="{width}px">
	<!-- Above the layer that closes the list, so a click in the field stays there. -->
	<div
		class="vk-field flex h-(--control) min-w-0 items-center {open ? 'relative z-50' : ''}"
		data-open={open || undefined}
	>
		<input
			bind:this={input}
			id={id ?? field?.id}
			{disabled}
			type="text"
			role="combobox"
			autocomplete="off"
			spellcheck="false"
			aria-label={label}
			aria-expanded={open}
			aria-controls="{uid}-list"
			aria-autocomplete="list"
			aria-activedescendant={open && flat[active] ? `${uid}-list-${active}` : undefined}
			aria-invalid={invalid || field?.invalid || undefined}
			aria-describedby={field?.note}
			{placeholder}
			class="h-full w-full min-w-0 flex-1 bg-transparent pl-3 text-inherit text-ellipsis outline-none"
			value={typed ?? inWords}
			oninput={(e) => type(e.currentTarget.value)}
			onfocus={(e) => e.currentTarget.select()}
			onclick={() => {
				if (!search) show();
			}}
			onblur={leave}
			{onkeydown}
		/>
		{#if search && lookup.state === 'searching'}
			<Spinner class="mr-2.5 text-muted-foreground" />
		{:else if value && !required && !disabled}
			<button
				type="button"
				tabindex="-1"
				class="grid h-full w-8 shrink-0 place-items-center text-muted-foreground hover:text-foreground"
				aria-label={kit.labels.clear()}
				data-tip={kit.labels.clear()}
				onmousedown={(e) => e.preventDefault()}
				onclick={() => {
					clear();
					input?.focus();
				}}><Icon icon="close" /></button
			>
		{:else}
			<Icon
				icon={search ? 'search' : 'expand'}
				class="pointer-events-none mx-2.5 text-muted-foreground"
			/>
		{/if}
	</div>
	<Popup
		{open}
		through
		onclose={() => {
			typed = null;
			hide();
		}}
		label={label ?? kit.labels.search()}
		class="w-max max-w-[max(var(--anchor),24rem)] min-w-(--anchor) p-1"
	>
		{#if search && lookup.state === 'failed'}
			<!-- The field keeps the focus, or leaving it would close this. -->
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div
				class="flex items-center gap-2 px-2 py-1.5 text-sm"
				onmousedown={(e) => e.preventDefault()}
			>
				<Icon icon="failed" weight="fill" class="text-destructive" />
				<span class="min-w-0 flex-1">{kit.labels.searchFailed()}</span>
				<Retry onclick={() => lookup.retry()} />
			</div>
		{:else}
			<OptionList
				id="{uid}-list"
				{groups}
				{value}
				{active}
				{label}
				{empty}
				onpick={pick}
				onactive={(i) => (active = i)}
			/>
		{/if}
	</Popup>
</div>
