<script lang="ts">
	import { Button, Combobox, Dialog, Field, Select } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import { findTowns, materials } from '$lib/gallery/stand-in';

	let material = $state('ash');
	let none = $state('');
	let town = $state('24103');
	let townName = $state<string | null>('24103 Kiel');
	let must = $state('oak');
	let open = $state(false);
</script>

<div class="grid max-w-2xl gap-6">
	<div>
		<h1 class="text-lg font-semibold">Combobox</h1>
		<p class="text-sm text-muted-foreground">
			One value found by typing into the field itself. For a few options that are read rather than
			typed there is Select.
		</p>
	</div>

	<Case
		title="A held list"
		note="Click to browse the sections, or type any words in any order. A number known by heart is on top after its first digits: type 2210 and press Enter. Leaving without a pick puts back what was there."
	>
		<div class="grid gap-4 sm:grid-cols-2">
			<Field label="Material" hint={`Stored: ${material || 'nothing'}`}>
				<Combobox options={materials} value={material} onchange={(v) => (material = v)} />
			</Field>
			<Field label="Second material" optional>
				<Combobox
					options={materials}
					value={none}
					placeholder="Number or name"
					onchange={(v) => (none = v)}
				/>
			</Field>
		</div>
	</Case>

	<Case
		title="On a server"
		note="Asks after a pause, from two letters. Only the answer to the latest question counts. Type ham, or type xx to see a search that fails."
	>
		<Field label="Town" hint={`Stored: ${town || 'nothing'}`}>
			<Combobox
				search={findTowns}
				value={town}
				shown={townName}
				placeholder="Postcode or name"
				onchange={(v, o) => {
					town = v;
					townName = o ? `${o.code} ${o.label}` : null;
				}}
			/>
		</Field>
	</Case>

	<Case
		title="In a dialog"
		note="The list may reach past the dialog's edge. Escape closes the list first, then the dialog."
	>
		<Button variant="secondary" onclick={() => (open = true)}>Open the dialog</Button>
		<Dialog
			{open}
			onclose={() => (open = false)}
			title="Add a part"
			action={{ label: 'Add', onclick: () => (open = false), disabled: !material }}
		>
			<div class="grid gap-4">
				<Field label="Material">
					<Combobox options={materials} value={material} onchange={(v) => (material = v)} />
				</Field>
				<Field label="The same as a Select">
					<Select
						class="w-full"
						options={materials}
						value={material}
						onchange={(v) => (material = v)}
					/>
				</Field>
			</div>
		</Dialog>
	</Case>

	<Case title="States" note="One that cannot be emptied, one with an error, one that is off.">
		<div class="grid gap-4 sm:grid-cols-3">
			<Field label="Cannot be emptied">
				<Combobox required options={materials} value={must} onchange={(v) => (must = v)} />
			</Field>
			<Field label="With an error" error="Pick a material that is in stock">
				<Combobox options={materials} value="beech" onchange={() => {}} />
			</Field>
			<Field label="Off">
				<Combobox disabled options={materials} value="larch" onchange={() => {}} />
			</Field>
		</div>
	</Case>
</div>
