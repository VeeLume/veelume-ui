<script lang="ts">
	/** Values stored one by one, each when its field is left. */
	import { RecordForm, Settings, createRecordForm, type FieldSpec } from '@veelume/ui';
	import { house, houseChecks, shopFields, type House } from '$lib/workshop/house.svelte';

	const fields: FieldSpec<House>[] = [
		...shopFields,
		{
			name: 'closed_until',
			label: 'Closed until',
			kind: 'date',
			optional: true,
			hint: 'For holidays.'
		},
		{
			name: 'week_hours',
			label: 'Hours a week for each person',
			kind: 'number',
			unit: 'h',
			hint: 'Planning warns when somebody has more to do than that.'
		}
	];
	const form = createRecordForm<House>({
		saves: 'as-you-go',
		record: () => house.now,
		checks: houseChecks,
		save: house.save
	});
</script>

<Settings.Page title="Workshop">
	<RecordForm {form} {fields} />
</Settings.Page>
