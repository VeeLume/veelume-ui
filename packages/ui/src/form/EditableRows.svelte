<script lang="ts" generics="T extends Record<string, unknown>">
	/**
	 * A short list edited where it stands: classes with their lower bounds, a rate
	 * per year. The columns are field descriptors, as in a `RecordForm`.
	 *
	 * A row is stored when it is left. Meanwhile it is locked, and the list may
	 * sort it to another place once it is through: the row is then pointed out for
	 * a moment. A row that could not be stored keeps what was typed and says why.
	 * Enter goes on in the same column of the next row, Escape puts the row back.
	 *
	 * With `move` the rows have an order the user sets: by a handle, dragged or with
	 * the arrow keys.
	 *
	 * Narrower than 560 px it is a list, as every table of the kit: a row is read
	 * there, and pressing it opens its fields in a sheet, with moving and removing.
	 *
	 * For a handful of rows. A long list is read in a table and edited as a record.
	 */
	import Button from '../actions/Button.svelte';
	import { getKitContext } from '../context/index.js';
	import { breakpoints } from '../theme/breakpoints.svelte.js';
	import Icon from '../icon/Icon.svelte';
	import type { Checks } from './draft.js';
	import { createReorder } from '../reorder/index.svelte.js';
	import { causeOf } from '../state/types.js';
	import EditableLine from './EditableLine.svelte';
	import EditableRow from './EditableRow.svelte';
	import EditableSheet from './EditableSheet.svelte';
	import { isReadonly, type FieldSpec, type NewRow, type RowLine } from './types.js';

	let {
		rows,
		key,
		fields,
		label,
		checks = undefined,
		save,
		add = undefined,
		remove = undefined,
		canRemove = () => true,
		move = undefined,
		marked = () => false,
		line = undefined,
		class: klass = ''
	}: {
		rows: readonly T[];
		/** Stays the same when a row is renamed. */
		key: (row: T) => string;
		fields: FieldSpec<T>[];
		/** What the list holds, for a reader who does not see the page around it. */
		label: string;
		checks?: Checks<T>;
		save: (row: T, patch: Partial<T>) => Promise<unknown>;
		add?: NewRow<T>;
		remove?: (row: T) => Promise<unknown> | void;
		canRemove?: (row: T) => boolean;
		/** Stores a row at another place, counted in the finished order. */
		move?: (row: T, to: number) => Promise<unknown> | void;
		/** The row that counts today, on a ground of its own. */
		marked?: (row: T) => boolean;
		/** What a row says where the columns have no room: "6 m² at 89,00 €", and
		 *  its total at the end. Without it, every value stands there with its name. */
		line?: (row: T) => RowLine;
		class?: string;
	} = $props();

	const kit = getKitContext();

	let adding = $state.raw<T | null>(null);
	let landed = $state<string | null>(null);
	const name = $derived(fields[0]?.name);
	const nameOf = (row: T) => String(row[name] ?? '');

	let table = $state<HTMLTableElement | null>(null);
	let said = $state('');
	const order = createReorder<T>({
		rows: () => rows,
		key: (row) => key(row),
		move: (row, to) => move?.(row, to),
		element: () => table,
		labels: () => kit.labels,
		onplaced: (row, place, count) =>
			(said = kit.labels.movedTo({ name: nameOf(row), place, count }))
	});
	/** Why a row went back to where it was. */
	function backWhy(row: T) {
		if (order.failed?.key !== key(row)) return null;
		const { text, details } = causeOf(order.failed.error, kit.labels);
		return [kit.labels.saveFailed(), text ?? details].filter(Boolean).join('. ');
	}

	async function store(patch: Partial<T>) {
		if (!add || !adding) return;
		const stored = await add.save({ ...adding, ...patch });
		landed = stored ? key(stored) : null;
		adding = null;
	}

	// ── without room for columns ─────────────────────────────────────────────
	const NARROW = 560;
	let width = $state(0);
	// A row being typed in the table is not taken away by a narrower window.
	const narrow = $derived(width > 0 && breakpoints.room(width) < NARROW && !adding);

	/** The row in the sheet: one of the list by its key, or a new one. */
	let open = $state.raw<{ key: string } | { fresh: T } | null>(null);
	const at = $derived(
		open && 'key' in open
			? order.rows.findIndex((r) => key(r) === (open as { key: string }).key)
			: -1
	);
	const opened = $derived(at < 0 ? undefined : order.rows[at]);
	const changes = (row: T) =>
		!!move ||
		(!!remove && canRemove(row)) ||
		fields.some((f) => f.kind !== 'display' && !isReadonly(f, row));
	function close() {
		order.settle();
		open = null;
	}
	async function storeFresh(row: T, patch: Partial<T>) {
		const stored = await add?.save({ ...row, ...patch });
		landed = stored ? key(stored) : null;
	}
	async function storeOpen(row: T, patch: Partial<T>) {
		landed = null;
		await save(row, patch);
		landed = key(row);
	}
</script>

<div class="@container min-w-0 {klass}" bind:clientWidth={width}>
	{#if narrow}
		<ul class="divide-y divide-border" aria-label={label}>
			{#each order.rows as row (key(row))}
				<EditableLine
					{row}
					{fields}
					line={line?.(row)}
					marked={marked(row)}
					landed={landed === key(row)}
					problem={backWhy(row)}
					onopen={changes(row) ? () => (open = { key: key(row) }) : undefined}
				/>
			{/each}
		</ul>
	{:else}
		<div class="overflow-x-auto">
			<table bind:this={table} class="w-full text-sm" aria-label={label}>
				<thead>
					<tr class="text-xs text-muted-foreground">
						{#if move}<th class="w-px"><span class="sr-only">{kit.labels.order()}</span></th>{/if}
						{#each fields as f (f.name)}
							<th
								class="px-2 py-2 font-normal first:pl-(--pad) last:pr-(--pad) {f.kind === 'number'
									? 'w-28 text-right @md:w-36'
									: f.kind === 'display'
										? 'text-left'
										: 'min-w-32 text-left'}">{f.label}</th
							>
						{/each}
						{#if remove || adding}<th class="w-px"
								><span class="sr-only">{kit.labels.remove()}</span></th
							>{/if}
					</tr>
				</thead>
				{#each order.rows as row, i (key(row))}
					<EditableRow
						{row}
						{fields}
						{checks}
						save={(patch) => save(row, patch)}
						onremove={remove && canRemove(row) ? () => remove(row) : undefined}
						removeLabel={kit.labels.removeOne({ name: nameOf(row) })}
						removable={!!remove || !!adding}
						marked={marked(row)}
						landed={landed === key(row)}
						name={nameOf(row)}
						handle={move ? order.handle(row) : undefined}
						place={order.look(row, i)}
						problem={backWhy(row)}
					/>
				{/each}
				{#if adding}
					<EditableRow
						row={adding}
						{fields}
						{checks}
						save={store}
						onremove={() => {
							adding = null;
						}}
						removeLabel={kit.labels.cancel()}
						removable
						fresh
						movable={!!move}
					/>
				{/if}
			</table>
		</div>
	{/if}
	{#if move}<span class="sr-only" role="status">{said}</span>{/if}
	{#if add && !adding}
		<div class="px-(--pad) py-2 {rows.length || !narrow ? 'border-t border-border' : ''}">
			<Button
				variant="ghost"
				class="-ml-2.5"
				onclick={() => (narrow ? (open = { fresh: add.empty() }) : (adding = add.empty()))}
			>
				<Icon icon="add" />{add.label}
			</Button>
		</div>
	{/if}
</div>

{#if open && 'fresh' in open && add}
	{@const row = open.fresh}
	<EditableSheet
		{row}
		title={add.label}
		{fields}
		{checks}
		save={(patch) => storeFresh(row, patch)}
		onclose={close}
	/>
{:else if opened}
	{#key key(opened)}
		<EditableSheet
			row={opened}
			title={nameOf(opened)}
			{fields}
			{checks}
			save={(patch) => storeOpen(opened, patch)}
			onclose={close}
			onremove={remove && canRemove(opened) ? () => remove(opened) : undefined}
			onmove={move && rows.length > 1
				? (by, button) => void order.nudge(by, key(opened), button)
				: undefined}
			place={at + 1}
			count={order.rows.length}
			problem={backWhy(opened)}
		/>
	{/key}
{/if}
