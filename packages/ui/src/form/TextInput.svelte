<script lang="ts">
	/**
	 * Text, on one line or several. A field of several lines grows with its text
	 * instead of scrolling inside a box.
	 *
	 * `oninput` hears every letter. `onchange` hears a new value once, when the
	 * field is left or on Enter, for a value that is stored by itself; Escape then
	 * puts back what was there on entering.
	 */
	import { getFieldContext } from './field.js';

	let {
		value,
		oninput = undefined,
		onchange = undefined,
		onleave = undefined,
		multiline = false,
		type = 'text',
		placeholder = undefined,
		unit = undefined,
		label = undefined,
		id = undefined,
		disabled = false,
		invalid = false,
		class: klass = ''
	}: {
		value: string;
		oninput?: (next: string) => void;
		onchange?: (next: string) => void;
		/** Left, or Enter on a single line, whether or not the text changed. */
		onleave?: () => void;
		multiline?: boolean;
		/** Picks the phone's keyboard. The value stays text. */
		type?: 'text' | 'email' | 'url' | 'tel' | 'password';
		/** An example, or what applies while the field is empty. Never the label. */
		placeholder?: string;
		/** At the field's end. */
		unit?: string;
		/** Accessible name, when no visible label names the field. */
		label?: string;
		id?: string;
		disabled?: boolean;
		/** Inside a Field its error does this. */
		invalid?: boolean;
		class?: string;
	} = $props();

	const field = getFieldContext();
	/** What stands in the field, while it differs from what is stored. */
	let typed = $state<string | null>(null);

	const shared = $derived({
		id: id ?? field?.id,
		disabled,
		placeholder,
		'aria-label': label,
		'aria-invalid': invalid || field?.invalid || undefined,
		'aria-describedby': field?.note
	});

	function input(next: string) {
		if (oninput) oninput(next);
		else typed = next;
	}
	function leave() {
		if (typed !== null && typed !== value) onchange?.(typed);
		typed = null;
		onleave?.();
	}
	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' && !multiline && !e.isComposing) leave();
		if (e.key === 'Escape' && typed !== null && typed !== value) {
			e.preventDefault();
			e.stopPropagation();
			typed = null;
		}
	}
</script>

{#if multiline}
	<textarea
		{...shared}
		rows="3"
		class="vk-field field-sizing-content min-h-24 w-full resize-y px-3 py-2 {klass}"
		value={typed ?? value}
		oninput={(e) => input(e.currentTarget.value)}
		onblur={leave}
		{onkeydown}></textarea>
{:else}
	<div class="vk-field flex h-(--control) min-w-0 items-center {klass}">
		<input
			{...shared}
			{type}
			class="h-full w-full min-w-0 flex-1 bg-transparent px-3 text-inherit outline-none"
			value={typed ?? value}
			oninput={(e) => input(e.currentTarget.value)}
			onblur={leave}
			{onkeydown}
		/>
		{#if unit}<span class="shrink-0 pr-3 text-xs text-muted-foreground">{unit}</span>{/if}
	</div>
{/if}
