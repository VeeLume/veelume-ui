<script lang="ts">
	/**
	 * A control with its label above and one line below: the hint, or in its place
	 * what is wrong. The kit's controls inside take their id, their red edge and
	 * their description from it, so nothing has to be wired by hand.
	 *
	 * `RecordForm` draws its fields with it. Use it directly for the few fields of
	 * a dialog or a sign-in page.
	 */
	import type { Snippet } from 'svelte';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import { setFieldContext } from './field.js';

	let {
		label,
		hint = undefined,
		error = undefined,
		optional = false,
		id = undefined,
		inline = false,
		class: klass = '',
		end,
		below,
		children
	}: {
		label: string;
		hint?: string;
		/** What is wrong and what would be right. Replaces the hint. */
		error?: string | null;
		/** Says so beside the label. The others are never marked with a star. */
		optional?: boolean;
		id?: string;
		/** The control brings its own label: a checkbox, a switch in its row. */
		inline?: boolean;
		class?: string;
		/** At the label's end: how the value is being stored. */
		end?: Snippet;
		/** Under the control and what is wrong with it: a question, or the ways on. */
		below?: Snippet;
		children: Snippet;
	} = $props();

	const kit = getKitContext();
	const uid = $props.id();
	const own = $derived(id ?? uid);

	setFieldContext({
		get id() {
			return own;
		},
		get label() {
			return label;
		},
		get invalid() {
			return !!error;
		},
		get note() {
			return error || hint ? `${own}-note` : undefined;
		}
	});
</script>

<div class="grid min-w-0 content-start gap-1 {klass}">
	{#if !inline}
		<div class="flex min-w-0 items-baseline gap-2 text-xs text-muted-foreground">
			<label class="min-w-0 wrap-break-word" for={own}>{label}</label>
			{#if optional}<span class="shrink-0 text-faint">{kit.labels.optional()}</span>{/if}
			{#if end}<span class="ml-auto shrink-0">{@render end()}</span>{/if}
		</div>
	{/if}
	{@render children()}
	{#if error}
		<p id="{own}-note" class="flex gap-1.5 text-xs text-destructive">
			<Icon icon="failed" weight="fill" class="mt-px" /><span class="min-w-0 wrap-break-word"
				>{error}</span
			>
		</p>
	{/if}
	{@render below?.()}
	{#if hint && !error}
		<p id="{own}-note" class="text-xs text-muted-foreground">{hint}</p>
	{/if}
</div>
