<script lang="ts" generics="T extends Record<string, unknown>">
	/**
	 * Renders a record from a field descriptor list, plus the save affordance.
	 *
	 * This is what archetype E actually reuses: "the same EDITOR", not the same
	 * surface. A solo record is this component with nothing around it; a
	 * collection surface is this component in a detail pane.
	 *
	 * How it saves is the form's own business (`createRecordForm`'s `saves`):
	 *
	 *   together    one Save for all changes. The cluster stands top-right of the
	 *               form (`placement="own"`), or the host puts
	 *               `recordFormActions(form)` in the bar the record owns
	 *               (`placement="host"`). Yes or no is a checkbox.
	 *   as-you-go   no Save. Each field says that its value is being stored, was
	 *               stored, or could not be. Yes or no is a switch.
	 *
	 * What is wrong stands at its field, and so does the question when someone
	 * else changed the same field meanwhile. Only a failure of the whole save
	 * stands above the fields.
	 *
	 * One column, as wide as reading is easy. `half` pairs short fields, `cards`
	 * puts every section on a card of its own, two across where there is room.
	 */
	import type { Snippet } from 'svelte';
	import Actions from '../actions/Actions.svelte';
	import Spinner from '../actions/Spinner.svelte';
	import TextButton from '../actions/TextButton.svelte';
	import type { Action } from '../actions/types.js';
	import Card from '../card/Card.svelte';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import Notice from '../state/Notice.svelte';
	import { causeOf } from '../state/types.js';
	import { recordFormActions } from './actions.js';
	import Field from './Field.svelte';
	import FieldControl from './FieldControl.svelte';
	import FieldQuestion from './FieldQuestion.svelte';
	import type { RecordForm } from './recordForm.svelte.js';
	import { isReadonly, sectionsOf, type FieldSpec } from './types.js';

	let {
		form,
		fields,
		placement = 'own',
		cards = false,
		secondary = [],
		overflow = [],
		class: klass = '',
		after
	}: {
		form: RecordForm<T>;
		fields: FieldSpec<T>[];
		/** Where the save cluster renders — see the component doc. */
		placement?: 'own' | 'host';
		/** Sections as cards. Not inside a card. */
		cards?: boolean;
		/** `own` only: further ② actions beside Discard — the closing operations. */
		secondary?: Action[];
		/** `own` only: ③ actions — a delete belongs here, destructive. */
		overflow?: Action[];
		class?: string;
		/** Under a section's fields, by its name: a table that belongs to it. */
		after?: Snippet<[string]>;
	} = $props();

	const kit = getKitContext();
	const uid = $props.id();
	const sections = $derived(sectionsOf(fields));
	// Derived, so a swapped `form` prop gets its own cluster.
	const fa = $derived(recordFormActions(form, kit));
	let root = $state<HTMLElement | null>(null);

	const failed = $derived.by(() => {
		const error = form.error;
		if (!error || error.kind === 'write-diverged') return null;
		// Said at the fields already.
		if (error.kind === 'validation' && error.fields && !error.message) return null;
		return causeOf(error, kit.labels);
	});

	/** Why this field could not be stored, where it is stored by itself. */
	function whyNot(name: keyof T & string): string | null {
		const mark = form.mark(name);
		if (mark?.state !== 'failed' || form.undecided.includes(name)) return null;
		const { text, details } = causeOf(mark.error, kit.labels);
		return [kit.labels.saveFailed(), text ?? details].filter(Boolean).join('. ');
	}

	// A save that was refused leads to the first field that needs the reader.
	// Not one from before the form was on screen.
	// svelte-ignore state_referenced_locally
	let seen = form.refusals;
	$effect(() => {
		const { refusals } = form;
		if (refusals === seen) return;
		seen = refusals;
		queueMicrotask(() => {
			const at = root?.querySelector<HTMLElement>(
				'[aria-invalid="true"], [data-invalid], [data-asks]'
			);
			const inside = at?.querySelector<HTMLElement>('button, [tabindex="0"]');
			(inside ?? at)?.focus();
		});
	});
</script>

{#snippet stored(state: string | undefined)}
	{#if state === 'saving'}
		<span class="inline-flex items-center gap-1"><Spinner />{kit.labels.saving()}</span>
	{:else if state === 'saved'}
		<span class="vk-passing inline-flex items-center gap-1 text-success">
			<Icon icon="done" />{kit.labels.saved()}
		</span>
	{/if}
{/snippet}

{#snippet line(f: FieldSpec<T>)}
	{@const mark = form.asYouGo ? form.mark(f.name) : undefined}
	{@const asks = !isReadonly(f, form.value) && form.undecided.includes(f.name)}
	{@const why = whyNot(f.name)}
	{#snippet end()}{@render stored(mark?.state)}{/snippet}
	<Field
		{end}
		id="{uid}-{f.name}"
		label={f.label}
		hint={f.kind === 'boolean' ? undefined : f.hint}
		optional={f.optional}
		error={form.problems[f.name] ?? why}
		inline={f.kind === 'boolean'}
		class={f.half ? '' : 'col-span-full'}
	>
		{#snippet below()}
			{#if asks}
				<div data-asks><FieldQuestion {form} field={f} /></div>
			{/if}
			{#if why}
				<div class="flex gap-3 text-xs">
					<TextButton onclick={() => form.leave(f.name)}>{kit.labels.retry()}</TextButton>
					<TextButton onclick={() => form.revert(f.name)}>{kit.labels.discard()}</TextButton>
				</div>
			{/if}
		{/snippet}
		<FieldControl {form} field={f} {end} />
	</Field>
{/snippet}

{#snippet body(section: { name: string; fields: FieldSpec<T>[] })}
	<div class="@container">
		<div class="grid grid-cols-1 gap-x-4 gap-y-4 @min-[18rem]:grid-cols-2">
			{#each section.fields as f (f.name)}{@render line(f)}{/each}
		</div>
	</div>
	{@render after?.(section.name)}
{/snippet}

<div
	bind:this={root}
	class="@container grid w-full content-start gap-5 {cards ? '' : 'max-w-140'} {klass}"
>
	{#if placement === 'own' && (!form.asYouGo || secondary.length || overflow.length)}
		<Actions
			primary={form.asYouGo ? undefined : fa.primary}
			secondary={form.asYouGo ? secondary : [...fa.secondary, ...secondary]}
			{overflow}
			class="justify-end"
		/>
	{/if}

	<!-- Announced, since the button that says it may be elsewhere on the page. -->
	<span class="sr-only" role="status">{form.saved ? kit.labels.saved() : ''}</span>

	{#if form.restored}
		<Notice actions={[{ label: kit.labels.discard(), onclick: () => form.reset() }]}>
			{kit.labels.changesRestored()}
		</Notice>
	{/if}
	{#if failed}
		<Notice
			tone="destructive"
			title={kit.labels.saveFailed()}
			actions={[
				{ label: kit.labels.retry(), onclick: () => void form.submit(), busy: form.saving }
			]}
		>
			{failed.text ?? failed.details ?? ''}
		</Notice>
	{:else if form.undecided.length && !form.asYouGo}
		<Notice tone="warning">{kit.labels.changedWhileEditing()}</Notice>
	{/if}

	{#if cards}
		<div class="grid items-start gap-(--pad) @3xl:grid-cols-2">
			{#each sections as section (section.name)}
				<Card title={section.name || undefined}>{@render body(section)}</Card>
			{/each}
		</div>
	{:else}
		{#each sections as section (section.name)}
			<section class="grid gap-3">
				{#if section.name}
					<h3 class="text-sm font-semibold">{section.name}</h3>
				{/if}
				{@render body(section)}
			</section>
		{/each}
	{/if}
</div>
