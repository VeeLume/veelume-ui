<script lang="ts" generics="T extends Record<string, unknown>">
	/**
	 * One row of `EditableRows` where the list has no room for columns: its fields at
	 * full size, and what the table has at a row's two ends. Internal.
	 */
	import { untrack } from 'svelte';
	import Actions from '../actions/Actions.svelte';
	import Button from '../actions/Button.svelte';
	import Spinner from '../actions/Spinner.svelte';
	import { getKitContext } from '../context/index.js';
	import Sheet from '../dialog/Sheet.svelte';
	import Icon from '../icon/Icon.svelte';
	import { breakpoints } from '../theme/breakpoints.svelte.js';
	import { recordFormActions } from './actions.js';
	import type { Checks } from './draft.js';
	import LeaveGuard from './LeaveGuard.svelte';
	import RecordForm from './RecordForm.svelte';
	import { createRecordForm } from './recordForm.svelte.js';
	import type { FieldSpec } from './types.js';

	let {
		row,
		title,
		fields,
		checks = undefined,
		save,
		onclose,
		onremove = undefined,
		onmove = undefined,
		place = 0,
		count = 0,
		problem = null
	}: {
		row: T;
		title: string;
		fields: FieldSpec<T>[];
		checks?: Checks<T>;
		save: (patch: Partial<T>) => Promise<unknown>;
		onclose: () => void;
		onremove?: () => Promise<unknown> | void;
		/** One place up or down, by the button that was pressed. */
		onmove?: (by: number, button: HTMLElement) => void;
		/** Where the row stands, from 1, and among how many. */
		place?: number;
		count?: number;
		/** Why a move of this row was not kept. */
		problem?: string | null;
	} = $props();

	const kit = getKitContext();
	const form = createRecordForm<T>({
		record: () => row,
		save: (patch) => save(patch),
		// A sheet is opened for one row and lives as long as it is open.
		checks: untrack(() => checks)
	});
	const saving = recordFormActions(form, kit, { save: kit.labels.save() });
	let guard = $state<LeaveGuard>();

	// However it was stored: by Save, or by "Try again" after a failure. Left open,
	// a new row could be stored a second time.
	$effect(() => {
		if (form.saved) untrack(onclose);
	});

	let removing = $state(false);
	let removeFailed = $state<string | null>(null);
	async function remove() {
		removing = true;
		removeFailed = null;
		try {
			await onremove?.();
			onclose();
		} catch (e) {
			removeFailed = e instanceof Error ? e.message : kit.labels.saveFailed();
		} finally {
			removing = false;
		}
	}
	const why = $derived(removeFailed ?? problem);
</script>

<LeaveGuard bind:this={guard} {form} />
<Sheet
	open
	at={breakpoints.isCompact ? 'bottom' : 'side'}
	{title}
	onclose={() => (guard ? guard.ask(onclose) : onclose())}
>
	{#snippet actions()}<Actions primary={saving.primary} />{/snippet}
	<RecordForm {form} {fields} placement="host" />

	{#if onremove || onmove}
		<div
			class="mt-(--pad) flex flex-wrap items-center justify-between gap-2 border-t border-border pt-(--gap)"
		>
			{#if onremove}
				<Button variant="ghost" class="-ml-2.5" disabled={removing} onclick={() => void remove()}>
					{#if removing}<Spinner />{:else}<Icon icon="delete" />{/if}{kit.labels.remove()}
				</Button>
			{/if}
			{#if onmove}
				{@const up = kit.labels.moveUp()}
				{@const down = kit.labels.moveDown()}
				<div class="ml-auto flex items-center gap-1">
					<span class="mr-1 text-sm text-muted-foreground tabular-nums"
						>{kit.labels.placeOf({ place, count })}</span
					>
					{#each [{ by: -1, name: up, off: place <= 1 }, { by: 1, name: down, off: place >= count }] as b (b.by)}
						<button
							type="button"
							class="vk-control grid size-(--control) place-items-center rounded-md bg-secondary
							       text-secondary-foreground hover:bg-secondary-hover focus-visible:ring-2
							       focus-visible:ring-ring focus-visible:outline-none aria-disabled:opacity-50"
							aria-label={b.name}
							data-tip={b.name}
							aria-disabled={b.off || undefined}
							onclick={(e) => !b.off && onmove(b.by, e.currentTarget)}
							><Icon icon={b.by < 0 ? 'collapse' : 'expand'} /></button
						>
					{/each}
				</div>
			{/if}
		</div>
		{#if why}
			<p class="mt-2 flex gap-1.5 text-xs text-destructive" role="alert">
				<Icon icon="failed" weight="fill" class="mt-px" />
				<span class="min-w-0 wrap-break-word">{why}</span>
			</p>
		{/if}
	{/if}
</Sheet>
