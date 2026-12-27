<script lang="ts">
	import {
		Actions,
		PageHeader,
		RecordForm,
		createRecordForm,
		getKitContext,
		recordFormActions,
		type Checks,
		type FieldSpec,
		type KitError
	} from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import { findTowns, materials, wait } from '$lib/gallery/stand-in';

	type Order = {
		title: string;
		number: string;
		customer: string | null;
		town: string | null;
		town_name: string | null;
		material: string | null;
		finish: string;
		width: number | null;
		height: number | null;
		price_cents: number | null;
		hours: number | null;
		insured: boolean;
		due: string | null;
		from: string | null;
		note: string;
	} & Record<string, unknown>;

	// What a reference field points into: in an app, a collection's `.all`.
	const PEOPLE = [
		{ id: 'p1', name: 'Ada Lovelace', city: 'London' },
		{ id: 'p2', name: 'Grace Hopper', city: 'Arlington' },
		{ id: 'p3', name: 'Margaret Hamilton', city: 'Cambridge' }
	];

	const stored = (): Order => ({
		title: 'Oak shelf',
		number: '1042',
		customer: 'p2',
		town: '24103',
		town_name: '24103 Kiel',
		material: 'oak',
		finish: 'oil',
		width: 240,
		height: 90,
		price_cents: null,
		hours: 6.5,
		insured: false,
		due: '2027-02-12',
		from: '08:00',
		note: 'Collect from the yard on Friday.'
	});

	const euros = { style: 'currency', currency: 'EUR' } as const;
	const fields: FieldSpec<Order>[] = [
		{ name: 'title', label: 'Title', kind: 'text', section: 'Order' },
		{ name: 'number', label: 'Number', kind: 'display', section: 'Order', half: true },
		{
			name: 'finish',
			label: 'Finish',
			kind: 'select',
			section: 'Order',
			half: true,
			options: [
				{ value: 'oil', label: 'Oiled' },
				{ value: 'wax', label: 'Waxed' },
				{ value: 'raw', label: 'Raw' }
			]
		},
		{ name: 'material', label: 'Material', kind: 'combobox', section: 'Order', options: materials },
		{ name: 'width', label: 'Width', kind: 'number', unit: 'cm', section: 'Order', half: true },
		{ name: 'height', label: 'Height', kind: 'number', unit: 'cm', section: 'Order', half: true },
		{
			name: 'hours',
			label: 'Hours',
			kind: 'number',
			section: 'Price',
			unit: 'h'
		},
		{
			name: 'price_cents',
			label: 'Price',
			kind: 'number',
			section: 'Price',
			scale: 100,
			format: euros,
			calculated: (o) => (o.hours ?? 0) * 6450,
			hint: 'Hours times 64,50 €, unless you set your own.'
		},
		{
			name: 'customer',
			label: 'Customer',
			kind: 'reference',
			section: 'Delivery',
			reference: {
				items: () => PEOPLE,
				key: (p: (typeof PEOPLE)[number]) => p.id,
				label: (p: (typeof PEOPLE)[number]) => p.name,
				detail: (p: (typeof PEOPLE)[number]) => p.city,
				title: 'Pick a customer',
				placeholder: 'Nobody yet'
			}
		},
		{
			name: 'town',
			label: 'Town',
			kind: 'combobox',
			section: 'Delivery',
			lookup: { search: findTowns, shown: (o) => o.town_name, placeholder: 'Postcode or name' }
		},
		{ name: 'due', label: 'Due', kind: 'date', section: 'Delivery', half: true },
		{ name: 'from', label: 'From', kind: 'time', section: 'Delivery', half: true, optional: true },
		{ name: 'insured', label: 'Insured on the way', kind: 'boolean', section: 'Delivery' },
		{ name: 'note', label: 'Note', kind: 'textarea', section: 'Delivery', optional: true }
	];
	const checks: Checks<Order> = {
		title: (v) => (v.trim() ? null : 'An order needs a title'),
		width: (v) => (v == null || v <= 0 ? 'Enter a width above 0' : null),
		height: (v) => (v == null || v <= 0 ? 'Enter a height above 0' : null),
		hours: (v) => (v != null && v < 0 ? 'Not less than 0' : null)
	};
	const only = (...names: string[]) => fields.filter((f) => names.includes(f.name));

	// Each specimen stores for itself, as a backend would, so what was saved stays.
	function specimen() {
		let saved = $state(stored());
		return createRecordForm<Order>({
			record: () => saved,
			checks,
			save: async (patch) => {
				await wait();
				saved = { ...saved, ...patch };
			}
		});
	}
	const live = specimen();
	const carded = specimen();

	// The same editor inside a record's own bar: the host places the cluster.
	const kit = getKitContext();
	const hosted = specimen();
	const hostedActions = recordFormActions(hosted, kit);

	const wrong = specimen();
	wrong.set('title', '');
	wrong.set('width', -5);
	void wrong.submit();

	// Somebody else was faster, once: the first save comes back diverged, and the
	// next one goes through, so the way out can be tried.
	let theirs = $state(stored());
	let raced = false;
	const diverged = createRecordForm<Order>({
		record: () => theirs,
		save: async (patch) => {
			await wait();
			if (!raced) {
				raced = true;
				theirs = { ...theirs, title: 'Oak shelf, two pieces', hours: 9 };
				const lost = Object.keys(patch).filter((k) => patch[k] !== theirs[k]);
				throw {
					kind: 'write-diverged',
					requested: patch,
					returned: theirs,
					diverged: lost
				} satisfies KitError;
			}
			theirs = { ...theirs, ...patch };
		}
	});
	diverged.set('title', 'Oak shelf for the hall');
	diverged.set('hours', 7);

	const record = stored();
	const failing = createRecordForm<Order>({
		record: () => record,
		save: async () => {
			await wait();
			throw { kind: 'offline', message: 'fetch failed: ECONNREFUSED' } satisfies KitError;
		}
	});
	failing.set('title', 'Oak shelf for the hall');
	void failing.submit();
</script>

<div class="grid max-w-5xl gap-6">
	<div>
		<h1 class="text-lg font-semibold">Record form</h1>
		<p class="text-sm text-muted-foreground">
			A record that is stored as one whole. Changes collect until Save, which says how many there
			are.
		</p>
	</div>

	<Case
		title="Every kind of field"
		note="Short pairs stand side by side. The price is worked out from the hours: type your own, and Use calculated brings it back. Empty the title or a measure and leave the field to see it checked. A value set back to what is stored is no change."
	>
		<RecordForm form={live} {fields} />
	</Case>

	<Case
		title="Sections as cards"
		note="Two across where there is room for it, one on a phone."
		frame={false}
	>
		<RecordForm form={carded} {fields} cards />
	</Case>

	<Case
		title="A save that was refused"
		note="Each message says what would be right, and goes as soon as the value is. Saving led to the first of them."
	>
		<RecordForm form={wrong} fields={only('title', 'width', 'height')} />
	</Case>

	<Case
		title="Changed in the meantime"
		note="Press Save. Both values were changed elsewhere since the page was opened, so each field shows the stored one and asks which stays. Saving waits for the answers and then goes through."
	>
		<RecordForm form={diverged} fields={only('title', 'hours')} />
	</Case>

	<Case title="Saving failed" note="The reason stands above the fields, and the change is kept.">
		<RecordForm form={failing} fields={only('title')} />
	</Case>

	<Case
		title="Save in the record's own bar"
		note="Inside a detail pane the record already has a bar, and Save belongs there. Once stored, the button itself says Saved."
		frame={false}
	>
		<div class="overflow-hidden rounded-lg border border-border bg-card">
			<PageHeader title="Order 1042">
				{#snippet actions()}
					<Actions primary={hostedActions.primary} secondary={hostedActions.secondary} />
				{/snippet}
			</PageHeader>
			<div class="p-(--pad)">
				<RecordForm
					form={hosted}
					fields={only('title', 'width', 'height', 'insured')}
					placement="host"
				/>
			</div>
		</div>
	</Case>
</div>
