<script lang="ts">
	/**
	 * A locale-aware number field, because the native one cannot be made to work
	 * here: `<input type="number">` follows the BROWSER's locale, so a German
	 * user on an en-US browser cannot type `1,50`. There is no attribute that
	 * overrides it, and in a browser app you do not control the setting.
	 *
	 * `type="text"` with `inputmode="decimal"` gets the numeric keypad on mobile
	 * without inheriting that behaviour.
	 *
	 * Raw while focused, formatted on leaving: formatting mid-keystroke fights the
	 * caret, and stripping the separator the reader just typed is worse than not
	 * formatting at all. Reached with Tab the whole number is selected, so that typing
	 * replaces it; a press puts the caret where it was pressed.
	 *
	 * `onchange` hears a new number once, when the field is left or on Enter, and
	 * Escape puts back what was there. `oninput` hears it while typing. Text that
	 * is no number stays in the field and is marked: it never turns into "empty".
	 */
	import { tick, untrack } from 'svelte';
	import { getKitContext } from '../context/index.js';
	import { getFieldContext } from './field.js';
	import { editNumber, readNumber, showNumber } from './number.js';

	let {
		value,
		onchange = undefined,
		oninput = undefined,
		onleave = undefined,
		onunreadable = undefined,
		format = undefined,
		scale = 1,
		inherited = null,
		unit = undefined,
		label = undefined,
		id = undefined,
		disabled = false,
		invalid = false,
		class: klass = ''
	}: {
		value: number | null;
		onchange?: (next: number | null) => void;
		oninput?: (next: number | null) => void;
		/** Left or Enter, whether or not the number changed. */
		onleave?: () => void;
		/** On leaving, when the text is no number: what to say about it. */
		onunreadable?: (why: string) => void;
		/** For `percent` a stored 0.19 is typed and shown as 19. */
		format?: Intl.NumberFormatOptions;
		/** Stored = displayed × scale. Lets a cents column edit as euros. */
		scale?: number;
		/** What applies while the field is empty, faint inside it. */
		inherited?: number | null;
		/** At the field's end: kg, days. A currency belongs to `format`. */
		unit?: string;
		/** Accessible name, when no visible label names the field. */
		label?: string;
		id?: string;
		disabled?: boolean;
		/** Inside a Field its error does this. */
		invalid?: boolean;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const field = getFieldContext();
	const look = $derived({ format, scale });

	/** The text while it is typed, and after leaving while it is no number. */
	let raw = $state<string | null>(null);
	let focused = $state(false);
	let before: number | null = null;
	/** The focus is coming from a press on the field itself. */
	let pressed = false;

	const read = (text: string) => readNumber(text, kit.formattingLocale, look);
	const edit = (n: number | null) => editNumber(n, kit.formattingLocale, look);
	const wrong = $derived(!focused && raw !== null && read(raw) === undefined);

	function enter(input: HTMLInputElement) {
		// The browser selected the formatted text, and the raw one that takes its
		// place would have the caret at its end: "70" would turn 64,5 into 64,570.
		if (!pressed) void tick().then(() => input === document.activeElement && input.select());
		pressed = false;
		raw ??= edit(value);
		before = value;
		focused = true;
	}
	function input(text: string) {
		raw = text;
		const next = read(text);
		if (next !== undefined) oninput?.(next);
	}
	/** Whether the text was a number. */
	function commit(): boolean {
		const next = read(raw ?? '');
		if (next === undefined) {
			onunreadable?.(kit.labels.notANumber({ example: showNumber(1234.5, kit.formattingLocale) }));
			return false;
		}
		if (next !== value) onchange?.(next);
		onleave?.();
		return true;
	}
	function leave() {
		pressed = false;
		if (raw === null) return;
		focused = false;
		// Untouched, it says nothing: 1/3 would come back rounded otherwise.
		if (raw === edit(value)) {
			raw = null;
			onleave?.();
		} else if (commit()) raw = null;
	}
	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' && !e.isComposing) commit();
		if (e.key === 'Escape' && raw !== edit(before)) {
			e.preventDefault();
			e.stopPropagation();
			raw = edit(before);
			oninput?.(before);
		}
	}

	// Another value came from outside, as when a form is reset.
	$effect(() => {
		const now = value;
		untrack(() => {
			if (raw === null || read(raw) === now) return;
			raw = focused ? edit(now) : null;
		});
	});
</script>

<div class="vk-field flex h-(--control) min-w-0 items-center tabular-nums {klass}">
	<input
		id={id ?? field?.id}
		{disabled}
		type="text"
		inputmode="decimal"
		autocomplete="off"
		aria-label={label}
		aria-invalid={invalid || field?.invalid || wrong || undefined}
		aria-describedby={field?.note}
		placeholder={inherited == null ? undefined : showNumber(inherited, kit.formattingLocale, look)}
		class="h-full w-full min-w-0 flex-1 bg-transparent px-3 [text-align:inherit] text-inherit outline-none"
		value={raw ?? showNumber(value, kit.formattingLocale, look)}
		oninput={(e) => input(e.currentTarget.value)}
		onpointerdown={(e) => (pressed = e.currentTarget !== document.activeElement)}
		onfocus={(e) => enter(e.currentTarget)}
		onblur={leave}
		{onkeydown}
	/>
	{#if unit}<span class="shrink-0 pr-3 text-xs text-muted-foreground">{unit}</span>{/if}
</div>
