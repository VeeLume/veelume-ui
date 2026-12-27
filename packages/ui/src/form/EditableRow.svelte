<script lang="ts" generics="T extends Record<string, unknown>">
	/** One row of `EditableRows`: a small form that saves when it is left. Internal. */
	import Spinner from '../actions/Spinner.svelte';
	import TextButton from '../actions/TextButton.svelte';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import Handle from '../reorder/Handle.svelte';
	import type { RowHandle } from '../reorder/types.js';
	import { causeOf } from '../state/types.js';
	import type { Checks } from './draft.js';
	import FieldControl from './FieldControl.svelte';
	import FieldQuestion from './FieldQuestion.svelte';
	import { createRecordForm } from './recordForm.svelte.js';
	import type { FieldSpec } from './types.js';

	let {
		row,
		fields,
		checks = undefined,
		save,
		onremove = undefined,
		removeLabel,
		removable = false,
		marked = false,
		landed = false,
		fresh = false,
		name = '',
		handle = undefined,
		movable = !!handle,
		place = null,
		problem = null
	}: {
		row: T;
		fields: FieldSpec<T>[];
		checks?: Checks<T>;
		save: (patch: Partial<T>) => Promise<unknown>;
		onremove?: () => Promise<unknown> | void;
		removeLabel: string;
		/** Whether any row of the list can go, which keeps the column. */
		removable?: boolean;
		marked?: boolean;
		landed?: boolean;
		/** Not stored yet: starts with the caret in its first field. */
		fresh?: boolean;
		name?: string;
		/** Takes the row to another place. */
		handle?: RowHandle;
		/** Whether the rows of the list can be moved, which keeps the column. */
		movable?: boolean;
		/** While a row of the list is dragged: whether it is this one, and how far it is off. */
		place?: { held: boolean; by: number } | null;
		/** Why a move of this row was not kept. */
		problem?: string | null;
	} = $props();

	const kit = getKitContext();
	const form = createRecordForm<T>({
		record: () => row,
		save: (patch) => save(patch),
		// The rows of one list share their checks for as long as they live.
		// svelte-ignore state_referenced_locally
		checks
	});

	let el = $state<HTMLTableRowElement | null>(null);
	let removing = $state(false);
	let removeFailed = $state<string | null>(null);
	const locked = $derived(form.saving || removing);

	const wrong = $derived(
		fields.flatMap((f) => (form.problems[f.name] ? [form.problems[f.name]] : []))
	);
	const why = $derived.by(() => {
		if (removeFailed) return removeFailed;
		if (problem && !form.error) return problem;
		const error = form.error;
		if (!error || error.kind === 'write-diverged') return null;
		if (error.kind === 'validation' && error.fields && !error.message) return null;
		const { text, details } = causeOf(error, kit.labels);
		return [kit.labels.saveFailed(), text ?? details].filter(Boolean).join('. ');
	});
	const asks = $derived(fields.filter((f) => form.undecided.includes(f.name)));

	$effect(() => {
		if (fresh) el?.querySelector('input')?.focus();
	});

	async function remove() {
		if (!onremove) return;
		removing = true;
		removeFailed = null;
		try {
			await onremove();
		} catch (e) {
			removeFailed = e instanceof Error ? e.message : kit.labels.saveFailed();
		} finally {
			removing = false;
		}
	}
	function onfocusout(e: FocusEvent) {
		if (el?.contains(e.relatedTarget as Node | null)) return;
		void form.submit();
	}
	function onkeydown(e: KeyboardEvent) {
		if (e.defaultPrevented || !(e.target instanceof HTMLInputElement)) return;
		if (e.key === 'Escape' && form.dirty) {
			e.preventDefault();
			e.stopPropagation();
			form.reset();
		}
		if (e.key !== 'Enter' || e.target.type !== 'text') return;
		// Keeps the value and goes on in the same column, as in a table of numbers.
		e.preventDefault();
		const cell = e.target.closest('td')?.cellIndex ?? 0;
		const next = el?.parentElement?.nextElementSibling as HTMLTableSectionElement | null;
		const at = next?.rows[0]?.cells[cell]?.querySelector('input');
		if (at) at.focus();
		else e.target.blur();
	}
</script>

<!-- A body of its own, so the row and what is said about it move as one. -->
<tbody
	data-reorder={handle ? '' : undefined}
	class={place?.held
		? 'relative z-10 bg-popover shadow-lg'
		: place
			? 'transition-transform duration-150'
			: ''}
	style:transform={place ? `translateY(${place.by}px)` : undefined}
>
	<tr
		bind:this={el}
		{onfocusout}
		{onkeydown}
		class="border-t border-border {marked ? 'bg-muted' : ''} {landed || form.saved
			? 'vk-landed'
			: ''}"
		aria-busy={locked}
	>
		{#if movable}
			<td class="w-px py-1.5 pl-1">
				{#if handle}<Handle {name} held={place?.held} {...handle} />{/if}
			</td>
		{/if}
		{#each fields as f (f.name)}
			<td
				class="px-2 py-1.5 first:pl-(--pad) last:pr-(--pad) {f.kind === 'number'
					? 'text-right'
					: ''}"
			>
				<FieldControl {form} field={f} cell disabled={locked} />
			</td>
		{/each}
		{#if removable}
			<td class="w-px py-1.5 pr-2 text-right">
				{#if locked}
					<span class="grid size-(--control) place-items-center text-muted-foreground"
						><Spinner /></span
					>
				{:else if onremove}
					<button
						type="button"
						class="vk-control grid size-(--control) place-items-center rounded-md text-muted-foreground
					       hover:bg-muted hover:text-foreground
					       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
						aria-label={removeLabel}
						data-tip={removeLabel}
						onclick={() => void remove()}><Icon icon="close" /></button
					>
				{/if}
			</td>
		{/if}
	</tr>
	{#if wrong.length || why || asks.length}
		<tr>
			<td
				class="px-(--pad) pb-2 text-xs"
				colspan={fields.length + (removable ? 1 : 0) + (movable ? 1 : 0)}
			>
				{#each asks as f (f.name)}<FieldQuestion {form} field={f} />{/each}
				{#if wrong.length || why}
					<div class="flex flex-wrap items-start gap-x-3 gap-y-1" role="alert">
						<span class="flex min-w-0 gap-1.5 text-destructive">
							<Icon icon="failed" weight="fill" class="mt-px" />
							<span class="min-w-0 wrap-break-word">{why ?? wrong.join('. ')}</span>
						</span>
						{#if why && !removeFailed && form.error}
							<TextButton onclick={() => void form.submit()}>{kit.labels.retry()}</TextButton>
						{/if}
						{#if form.dirty && !fresh}
							<TextButton onclick={() => form.reset()}>{kit.labels.discard()}</TextButton>
						{/if}
					</div>
				{/if}
			</td>
		</tr>
	{/if}
</tbody>
