<script lang="ts" generics="T extends Record<string, unknown>">
	/**
	 * The control a field descriptor asks for, bound to its form. Shared by
	 * `RecordForm` and `EditableRows`. Internal.
	 *
	 * A text or number is done when it is left; a pick is done at once.
	 */
	import type { Snippet } from 'svelte';
	import TextButton from '../actions/TextButton.svelte';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import PickerDialog from '../picker/PickerDialog.svelte';
	import Checkbox from './Checkbox.svelte';
	import Combobox from './Combobox.svelte';
	import DateInput from './DateInput.svelte';
	import { getFieldContext } from './field.js';
	import NumberInput from './NumberInput.svelte';
	import type { RecordForm } from './recordForm.svelte.js';
	import Segmented from './Segmented.svelte';
	import Select from './Select.svelte';
	import Switch from './Switch.svelte';
	import TextInput from './TextInput.svelte';
	import TimeInput from './TimeInput.svelte';
	import { isReadonly, type FieldSpec } from './types.js';

	let {
		form,
		field: f,
		cell = false,
		disabled = false,
		end
	}: {
		form: RecordForm<T>;
		field: FieldSpec<T>;
		/** In a row of a table: its column names it, and it fills its cell. */
		cell?: boolean;
		disabled?: boolean;
		/** How the value is being stored, for a kind that brings its own label. */
		end?: Snippet;
	} = $props();

	const kit = getKitContext();
	const context = getFieldContext();

	const stored = $derived(form.value[f.name] as unknown);
	const off = $derived(disabled || isReadonly(f, form.value));
	const empty = $derived(stored == null || stored === '');
	/** What the app worked out, while nothing else is stored. */
	const worked = $derived(f.calculated?.(form.value));
	const calculated = $derived(empty && worked != null);
	const shown = $derived(calculated ? worked : stored);
	const inherited = $derived(f.inherited?.(form.value));
	const invalid = $derived(!!form.problems[f.name]);
	const label = $derived(cell ? f.label : undefined);

	const put = (next: unknown) => form.set(f.name, next as T[typeof f.name]);
	function pick(next: unknown) {
		put(next);
		form.leave(f.name);
	}
	const leave = () => form.leave(f.name);

	// A number needs no room for a sentence, and beside it stands its badge.
	const width = $derived(cell || f.half ? 'w-full' : 'w-full max-w-48');

	let picking = $state(false);
	const referenced = $derived(
		empty ? undefined : f.reference?.items().find((i) => f.reference!.key(i) === String(stored))
	);
</script>

{#snippet control()}
	{#if f.kind === 'boolean'}
		{#if form.asYouGo && !cell}
			<!-- It acts at once, so it is a switch, in a row with its label. -->
			<div class="flex min-h-(--control) items-center justify-between gap-4">
				<label class="min-w-0 flex-1 text-sm wrap-break-word" for={context?.id}>
					<span class="font-medium">{f.label}</span>
					{#if f.hint}<span class="block text-xs text-muted-foreground">{f.hint}</span>{/if}
				</label>
				{#if end}<span class="shrink-0 text-xs text-muted-foreground">{@render end()}</span>{/if}
				<Switch id={context?.id} checked={Boolean(stored)} disabled={off} onchange={pick} />
			</div>
		{:else}
			<Checkbox
				class={cell ? '' : 'min-h-(--control) py-[calc((var(--control)-1lh)/2)]'}
				label={f.label}
				hint={cell ? undefined : f.hint}
				hideLabel={cell}
				checked={Boolean(stored)}
				disabled={off}
				onchange={pick}
			/>
		{/if}
	{:else if f.kind === 'display'}
		<!-- Beside another field it stands on that one's line. -->
		<p class="text-sm wrap-break-word {f.half ? 'flex min-h-(--control) items-center' : ''}">
			{f.render ? f.render(form.value) : (stored ?? kit.labels.notSet())}
		</p>
	{:else if f.kind === 'number'}
		{#key form.resets}
			<NumberInput
				class="{width} {cell ? 'text-right' : ''}"
				value={(shown as number | null) ?? null}
				inherited={inherited as number | null}
				format={f.format}
				scale={f.scale}
				unit={f.unit}
				{label}
				{invalid}
				disabled={off}
				oninput={put}
				onleave={leave}
				onunreadable={(why) => form.cannotRead(f.name, why)}
			/>
		{/key}
	{:else if f.kind === 'date'}
		<DateInput
			class={cell || f.half ? 'w-full' : ''}
			value={(stored as string | null) ?? null}
			disabled={off}
			onchange={put}
			onleave={leave}
		/>
	{:else if f.kind === 'time'}
		<TimeInput
			class={cell || f.half ? 'w-full' : ''}
			value={(stored as string | null) ?? null}
			disabled={off}
			onchange={put}
			onleave={leave}
		/>
	{:else if f.kind === 'select'}
		<Select
			class={cell || f.half ? 'w-full' : ''}
			{label}
			disabled={off}
			options={f.options ?? []}
			value={String(stored ?? '')}
			placeholder={kit.labels.notSet()}
			onchange={pick}
		/>
	{:else if f.kind === 'segmented'}
		<Segmented
			label={f.label}
			disabled={off}
			options={f.options ?? []}
			value={String(stored ?? '')}
			onchange={pick}
		/>
	{:else if f.kind === 'combobox'}
		<Combobox
			{label}
			disabled={off}
			options={f.options}
			search={f.lookup?.search}
			shown={f.lookup?.shown(form.value)}
			placeholder={f.lookup?.placeholder}
			value={String(stored ?? '')}
			{invalid}
			onchange={(v) => pick(v || null)}
		/>
	{:else if f.kind === 'reference' && f.reference}
		{@const ref = f.reference}
		<!-- A reference is picked, not typed: the button carries the picked item's
		     label (or the bare key while its collection is still loading), the
		     picker does the finding, and clearing writes null. -->
		<div class="flex items-center gap-2">
			<button
				type="button"
				id={context?.id}
				disabled={off}
				aria-label={label}
				data-invalid={invalid || undefined}
				aria-describedby={context?.note}
				class="vk-field flex h-(--control) min-w-0 flex-1 items-center px-3 text-left"
				onclick={() => (picking = true)}
			>
				<span class="truncate" class:text-muted-foreground={empty}>
					{referenced
						? ref.label(referenced)
						: empty
							? (ref.placeholder ?? kit.labels.notSet())
							: String(stored)}
				</span>
			</button>
			{#if !off && !empty}
				<button
					type="button"
					class="vk-control inline-flex size-(--control) shrink-0 items-center justify-center rounded-md
					       text-muted-foreground hover:bg-muted hover:text-foreground
					       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
					data-tip={kit.labels.clear()}
					aria-label={kit.labels.clear()}
					onclick={() => pick(null)}
				>
					<Icon icon="close" />
				</button>
			{/if}
		</div>
		<PickerDialog
			open={picking}
			onclose={() => (picking = false)}
			title={ref.title ?? f.label}
			items={ref.items() as unknown[]}
			key={ref.key}
			label={ref.label}
			detail={ref.detail}
			searchIn={ref.searchIn}
			onpick={([item]) => pick(ref.key(item))}
		/>
	{:else}
		<TextInput
			class="w-full"
			value={String(shown ?? '')}
			multiline={f.kind === 'textarea'}
			type={f.inputType}
			unit={f.unit}
			placeholder={inherited == null ? undefined : String(inherited)}
			{label}
			{invalid}
			disabled={off}
			oninput={put}
			onleave={leave}
		/>
	{/if}
{/snippet}

{#if worked != null && !off}
	<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
		<!-- Beside a text it would leave the text no room, so there it goes below. -->
		<div class={f.kind === 'number' && !cell ? 'w-48 max-w-full' : 'w-full'}>
			{@render control()}
		</div>
		{#if calculated}
			<span
				class="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-primary"
			>
				<Icon icon="calculated" size={14} />{kit.labels.calculated()}
			</span>
		{:else}
			<span class="text-xs">
				<TextButton onclick={() => pick(null)}>{kit.labels.useCalculated()}</TextButton>
			</span>
		{/if}
	</div>
{:else}
	{@render control()}
{/if}
