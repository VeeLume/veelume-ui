<script lang="ts">
	/** Somebody at a supplier's, new or later. */
	import {
		Actions,
		LeaveGuard,
		RecordForm,
		Sheet,
		createRecordForm,
		getKitContext,
		recordFormActions
	} from '@veelume/ui';
	import { personChecks, personFields } from './supplierFields';
	import type { Person, Supplier } from './suppliers';
	import { suppliers } from './suppliers.svelte';

	let {
		supplier: s,
		person,
		onclose
	}: {
		supplier: Supplier;
		/** Without an id it is somebody new. */
		person: Person;
		onclose: () => void;
	} = $props();

	const kit = getKitContext();
	// svelte-ignore state_referenced_locally
	const isNew = !person.id;
	const put = (people: Person[]) => suppliers.save(s.id, { people });

	const form = createRecordForm<Person>({
		record: () => person,
		checks: personChecks,
		save: (patch) =>
			put(
				isNew
					? [...s.people, { ...person, ...patch, id: crypto.randomUUID() }]
					: s.people.map((p) => (p.id === person.id ? { ...p, ...patch } : p))
			)
	});
	const saving = recordFormActions(form, kit, isNew ? { save: 'Add them' } : undefined);
	$effect(() => {
		if (form.saved) onclose();
	});
	let guard = $state<LeaveGuard>();

	// Undo may come when another supplier is open.
	// svelte-ignore state_referenced_locally
	const before = { id: s.id, people: s.people };
</script>

<LeaveGuard bind:this={guard} {form} />
<Sheet
	open
	at="side"
	title={isNew ? 'Somebody new' : person.name}
	onclose={() => guard?.ask(onclose)}
>
	{#snippet actions()}
		<Actions
			primary={saving.primary}
			overflow={isNew
				? []
				: [
						{
							label: 'Remove',
							icon: 'delete',
							destructive: true,
							guard: {
								undone: `${person.name} removed`,
								undo: () => void suppliers.save(before.id, { people: before.people })
							},
							onclick: () => {
								void put(s.people.filter((p) => p.id !== person.id));
								onclose();
							}
						}
					]}
		/>
	{/snippet}
	<RecordForm {form} fields={personFields} placement="host" />
</Sheet>
