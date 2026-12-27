<script lang="ts">
	/** A new order, filled in at the side while the list stays in sight. */
	import {
		Actions,
		LeaveGuard,
		RecordForm,
		Sheet,
		createRecordForm,
		getKitContext,
		recordFormActions
	} from '@veelume/ui';
	import { orderChecks, orderFields } from './fields';
	import type { Order } from './orders';
	import { blank, orders } from './store.svelte';

	let { onclose, onmade }: { onclose: () => void; onmade: (id: string) => void } = $props();

	const kit = getKitContext();
	const empty = blank();
	let made = '';
	const form = createRecordForm<Order>({
		record: () => empty,
		checks: orderChecks,
		save: async (patch) => {
			made = (await orders.create(patch)).id;
		}
	});
	const saving = recordFormActions(form, kit, { save: 'Take the order' });
	$effect(() => {
		if (form.saved) onmade(made);
	});
	let guard = $state<LeaveGuard>();
</script>

<LeaveGuard bind:this={guard} {form} />
<Sheet open at="side" title="New order" onclose={() => guard?.ask(onclose)}>
	{#snippet actions()}<Actions primary={saving.primary} />{/snippet}
	<RecordForm {form} fields={orderFields} placement="host" />
</Sheet>
