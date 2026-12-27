<script lang="ts">
	import { Card, RecordForm, createRecordForm, type FieldSpec, type KitError } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import { wait } from '$lib/gallery/stand-in';

	type Shop = {
		name: string;
		opens: string | null;
		rate_cents: number | null;
		reminders: boolean;
		units: string;
		until: string | null;
	} & Record<string, unknown>;

	const fields: FieldSpec<Shop>[] = [
		{ name: 'name', label: 'Name of the workshop', kind: 'text' },
		{
			name: 'rate_cents',
			label: 'Hourly rate',
			kind: 'number',
			scale: 100,
			format: { style: 'currency', currency: 'EUR' },
			half: true
		},
		{ name: 'opens', label: 'Opens at', kind: 'time', half: true },
		{
			name: 'units',
			label: 'Lengths in',
			kind: 'segmented',
			options: [
				{ value: 'cm', label: 'Centimetres' },
				{ value: 'mm', label: 'Millimetres' }
			]
		},
		{ name: 'until', label: 'Closed until', kind: 'date', optional: true },
		{
			name: 'reminders',
			label: 'Remind me of late orders',
			kind: 'boolean',
			hint: 'One message in the morning.'
		}
	];
	const stored = (): Shop => ({
		name: 'Workshop north',
		opens: '07:30',
		rate_cents: 6450,
		reminders: true,
		units: 'cm',
		until: null
	});

	let shop = $state(stored());
	const form = createRecordForm<Shop>({
		saves: 'as-you-go',
		record: () => shop,
		checks: {
			name: (v) => (v.trim() ? null : 'The workshop needs a name'),
			rate_cents: (v) => (v != null && v < 0 ? 'Not less than 0' : null)
		},
		save: async (patch) => {
			await wait();
			shop = { ...shop, ...patch };
		}
	});

	let other = $state(stored());
	let tries = 0;
	const failing = createRecordForm<Shop>({
		saves: 'as-you-go',
		record: () => other,
		save: async (patch) => {
			await wait();
			if (tries++ % 2 === 0) throw { kind: 'offline' } satisfies KitError;
			other = { ...other, ...patch };
		}
	});
	failing.set('name', 'Workshop south');
	failing.leave('name');
</script>

<div class="grid max-w-2xl gap-6">
	<div>
		<h1 class="text-lg font-semibold">Saved as you go</h1>
		<p class="text-sm text-muted-foreground">
			For values that are stored one by one, such as settings. There is no Save button, and never
			one beside fields like these.
		</p>
	</div>

	<Case
		title="Every field stores itself"
		note="Change something and leave the field, or press Enter: the field says that it is being stored and that it was. A pick and a switch are stored at once. An empty name is not stored and says why."
		frame={false}
	>
		<Card title="Workshop"><RecordForm {form} {fields} /></Card>
	</Case>

	<Case
		title="One could not be stored"
		note="The reason stands at the field, with what was typed. Try again works here."
		frame={false}
	>
		<Card title="Workshop"><RecordForm form={failing} fields={fields.slice(0, 2)} /></Card>
	</Case>
</div>
