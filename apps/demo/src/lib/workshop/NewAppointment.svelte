<script lang="ts">
	/** A new appointment, filled in at the side while the days stay in sight. */
	import {
		Actions,
		LeaveGuard,
		RecordForm,
		Sheet,
		createRecordForm,
		getKitContext,
		recordFormActions
	} from '@veelume/ui';
	import {
		appointmentChecks,
		appointmentFields,
		blankAppointment,
		type Appointment
	} from './appointments';
	import { appointments } from './appointments.svelte';
	import { isDone } from './orders';
	import { orders } from './store.svelte';

	let { onclose, onmade }: { onclose: () => void; onmade: (id: string) => void } = $props();

	const kit = getKitContext();
	const empty = blankAppointment();
	const open = $derived(orders.all.filter((o) => !isDone(o)));
	let made = '';
	const form = createRecordForm<Appointment>({
		record: () => empty,
		checks: appointmentChecks,
		save: async (patch) => {
			// Those who work on the order know what it is about.
			const people = orders.byKey(patch.order ?? '')?.people ?? [];
			made = (await appointments.create({ ...patch, people })).id;
		}
	});
	const saving = recordFormActions(form, kit, { save: 'Add the appointment' });
	$effect(() => {
		if (form.saved) onmade(made);
	});
	let guard = $state<LeaveGuard>();
</script>

<LeaveGuard bind:this={guard} {form} />
<Sheet open at="side" title="New appointment" onclose={() => guard?.ask(onclose)}>
	{#snippet actions()}<Actions primary={saving.primary} />{/snippet}
	<RecordForm {form} fields={appointmentFields(open)} placement="host" />
</Sheet>
