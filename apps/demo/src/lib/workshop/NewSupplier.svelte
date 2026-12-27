<script lang="ts">
	/** A new supplier, with what one knows on the first day. */
	import {
		Actions,
		LeaveGuard,
		RecordForm,
		Sheet,
		createRecordForm,
		getKitContext,
		recordFormActions
	} from '@veelume/ui';
	import { newSupplierFields, supplierChecks } from './supplierFields';
	import { blankSupplier, type Supplier } from './suppliers';
	import { suppliers } from './suppliers.svelte';

	let { onclose, onmade }: { onclose: () => void; onmade: (id: string) => void } = $props();

	const kit = getKitContext();
	const empty = blankSupplier();
	let made = '';
	const form = createRecordForm<Supplier>({
		record: () => empty,
		checks: supplierChecks,
		save: async (patch) => {
			made = (await suppliers.create(patch)).id;
		}
	});
	const saving = recordFormActions(form, kit, { save: 'Add the supplier' });
	$effect(() => {
		if (form.saved) onmade(made);
	});
	let guard = $state<LeaveGuard>();
</script>

<LeaveGuard bind:this={guard} {form} />
<Sheet open at="side" title="New supplier" onclose={() => guard?.ask(onclose)}>
	{#snippet actions()}<Actions primary={saving.primary} />{/snippet}
	<RecordForm {form} fields={newSupplierFields} placement="host" />
</Sheet>
