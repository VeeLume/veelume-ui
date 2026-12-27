<script lang="ts">
	import { Card, EditableRows, type FieldSpec, type KitError, type RowLine } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import { wait } from '$lib/gallery/stand-in';

	type Size = { id: string; name: string; from: number | null; note: string } & Record<
		string,
		unknown
	>;
	let sizes = $state<Size[]>([
		{ id: 'a', name: 'Offcut', from: 0, note: '212 boards' },
		{ id: 'b', name: 'Short', from: 80, note: '94 boards' },
		{ id: 'c', name: 'Standard', from: 200, note: '58 boards' },
		{ id: 'd', name: 'Long', from: 400, note: '7 boards' }
	]);
	const sizeFields: FieldSpec<Size>[] = [
		{ name: 'name', label: 'Class', kind: 'text' },
		{
			name: 'from',
			label: 'From',
			kind: 'number',
			unit: 'cm',
			readonly: (row) => row.id === 'a'
		},
		{ name: 'note', label: 'Holds', kind: 'display' }
	];
	const sorted = (rows: Size[]) => rows.toSorted((a, b) => (a.from ?? 0) - (b.from ?? 0));

	type Rate = { year: number; own: number | null; before: number; note: string } & Record<
		string,
		unknown
	>;
	let rates = $state<Rate[]>([
		{ year: 2027, own: null, before: 0.045, note: 'As in 2026' },
		{ year: 2026, own: 0.045, before: 0.04, note: 'Applies today' },
		{ year: 2025, own: null, before: 0.04, note: 'As in 2024' },
		{ year: 2024, own: 0.04, before: 0, note: '' }
	]);
	const rateFields: FieldSpec<Rate>[] = [
		{ name: 'year', label: 'Year', kind: 'display' },
		{
			name: 'own',
			label: 'Discount',
			kind: 'number',
			format: { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 2 },
			inherited: (r) => r.before
		},
		{ name: 'note', label: 'Note', kind: 'display' }
	];

	type Step = { id: string; name: string; minutes: number | null; dry: boolean } & Record<
		string,
		unknown
	>;
	let steps = $state<Step[]>([
		{ id: 'cut', name: 'Cut to length', minutes: 20, dry: false },
		{ id: 'sand', name: 'Sand', minutes: 45, dry: false },
		{
			id: 'oil',
			name: 'Oil both sides, let it soak in and wipe off the rest',
			minutes: 30,
			dry: true
		},
		{ id: 'fit', name: 'Fit the hinges', minutes: 25, dry: false },
		{ id: 'pack', name: 'Pack', minutes: 10, dry: false }
	]);
	const stepFields: FieldSpec<Step>[] = [
		{ name: 'name', label: 'Step', kind: 'text' },
		{ name: 'minutes', label: 'Time', kind: 'number', unit: 'min' },
		{ name: 'dry', label: 'Dries overnight', kind: 'boolean' }
	];
	function put<R>(list: R[], row: R, to: number) {
		const rest = list.filter((r) => r !== row);
		return [...rest.slice(0, to), row, ...rest.slice(to)];
	}

	let tries = 0;
	let moves = 0;
	let stubborn = $state<Size[]>([
		{ id: 'x', name: 'Standard', from: 200, note: '58 boards' },
		{ id: 'y', name: 'Long', from: 400, note: '7 boards' }
	]);
</script>

{#snippet ordered(line?: (row: Step) => RowLine)}
	<EditableRows
		label="Steps"
		{line}
		rows={steps}
		key={(r) => r.id}
		fields={stepFields}
		checks={{ name: (v) => (v.trim() ? null : 'A step needs a name') }}
		save={async (row, patch) => {
			await wait();
			steps = steps.map((s) => (s.id === row.id ? { ...s, ...patch } : s));
		}}
		move={async (row, to) => {
			await wait();
			const at = steps.find((s) => s.id === row.id);
			if (at) steps = put(steps, at, to);
		}}
		remove={async (row) => {
			await wait();
			steps = steps.filter((s) => s.id !== row.id);
		}}
		add={{
			label: 'Add a step',
			empty: () => ({ id: '', name: '', minutes: null, dry: false }),
			save: async (row) => {
				await wait();
				const stored = { ...row, id: crypto.randomUUID() };
				steps = [...steps, stored];
				return stored;
			}
		}}
	/>
{/snippet}

<div class="grid max-w-2xl gap-6">
	<div>
		<h1 class="text-lg font-semibold">Editable rows</h1>
		<p class="text-sm text-muted-foreground">
			A short list edited where it stands. A row is stored when you leave it.
		</p>
	</div>

	<Case
		title="Classes by their lower end"
		note="Change a number and leave the row: it is locked while it is stored, then finds its new place. Enter goes on in the same column, Escape puts the row back. The first row starts at 0 and stays. Leave a name empty to see a check."
		frame={false}
	>
		<Card title="Lengths" flush>
			<EditableRows
				label="Lengths"
				rows={sizes}
				key={(r) => r.id}
				fields={sizeFields}
				checks={{
					name: (v) => (v.trim() ? null : 'A class needs a name'),
					from: (v) => (v == null ? 'Say where the class begins' : null)
				}}
				save={async (row, patch) => {
					await wait();
					sizes = sorted(sizes.map((s) => (s.id === row.id ? { ...s, ...patch } : s)));
				}}
				remove={async (row) => {
					await wait();
					sizes = sizes.filter((s) => s.id !== row.id);
				}}
				canRemove={(row) => row.id !== 'a'}
				add={{
					label: 'Add a class',
					empty: () => ({ id: '', name: '', from: null, note: 'New' }),
					save: async (row) => {
						await wait();
						const stored = { ...row, id: crypto.randomUUID() };
						sizes = sorted([...sizes, stored]);
						return stored;
					}
				}}
			/>
		</Card>
	</Case>

	<Case
		title="A value per year"
		note="An empty year shows the earlier value faintly, since that is what applies. Type 5 to give it one of its own, empty the field to inherit again."
		frame={false}
	>
		<Card title="Discount" flush>
			<EditableRows
				label="Discount by year"
				rows={rates}
				key={(r) => String(r.year)}
				fields={rateFields}
				marked={(r) => r.year === 2026}
				checks={{ own: (v) => (v != null && (v < 0 || v > 1) ? 'Between 0 and 100 %' : null) }}
				save={async (row, patch) => {
					await wait();
					rates = rates.map((r) => (r.year === row.year ? { ...r, ...patch } : r));
				}}
			/>
		</Card>
	</Case>

	<Case
		title="In an order of your own"
		note="Take a row by its handle and drag it, press the up and down arrows on the handle, or press the handle for a menu. Escape while dragging puts it back. The new order shows at once and is stored behind it."
		frame={false}
	>
		<Card title="Steps" flush>
			{@render ordered()}
		</Card>
	</Case>

	<Case
		title="With no room for columns"
		note="Narrower than 560 pixels it is a list, on a phone or in a narrow place. Press a row to change it, move it or remove it. Without words of its own a row shows every value with its name, as on the left. On the right the page says what a row reads like."
		frame={false}
	>
		<div class="grid items-start gap-(--gap) sm:grid-cols-2">
			<Card title="Steps" flush>{@render ordered()}</Card>
			<Card title="In its own words" flush>
				{@render ordered((s) => ({
					subtitle: s.dry ? 'Dries overnight' : undefined,
					trailing: s.minutes === null ? undefined : `${s.minutes} min`
				}))}
			</Card>
		</div>
	</Case>

	<Case
		title="A row that could not be stored"
		note="Change something and leave the row. The first try fails: what was typed stays, and the row offers both ways on. The first move fails too: the row goes back and says why."
		frame={false}
	>
		<Card flush>
			<EditableRows
				label="Two lengths"
				rows={stubborn}
				key={(r) => r.id}
				fields={sizeFields}
				save={async (row, patch) => {
					await wait();
					if (tries++ % 2 === 0) throw { kind: 'offline' } satisfies KitError;
					stubborn = stubborn.map((s) => (s.id === row.id ? { ...s, ...patch } : s));
				}}
				move={async (row, to) => {
					await wait();
					if (moves++ % 2 === 0) throw { kind: 'offline' } satisfies KitError;
					const at = stubborn.find((s) => s.id === row.id);
					if (at) stubborn = put(stubborn, at, to);
				}}
			/>
		</Card>
	</Case>
</div>
