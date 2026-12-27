<script lang="ts">
	import {
		Actions,
		Button,
		LeaveGuard,
		PageHeader,
		RecordForm,
		createRecordForm,
		getKitContext,
		joinForms,
		recordFormActions,
		type FieldSpec
	} from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import { wait } from '$lib/gallery/stand-in';

	type Customer = { name: string; phone: string } & Record<string, unknown>;
	type Order = { title: string; days: number | null } & Record<string, unknown>;

	const kit = getKitContext();
	let customer = $state<Customer>({ name: 'Ada Fischer', phone: '040 1234' });
	let order = $state<Order>({ title: 'Oak shelf', days: 14 });

	const customerForm = createRecordForm<Customer>({
		record: () => customer,
		save: async (patch) => {
			await wait();
			customer = { ...customer, ...patch };
		}
	});
	const orderForm = createRecordForm<Order>({
		record: () => order,
		keep: 'gallery-order',
		checks: { title: (v) => (v.trim() ? null : 'An order needs a title') },
		save: async (patch) => {
			await wait();
			order = { ...order, ...patch };
		}
	});
	// The customer first: the order points at them.
	const both = joinForms(() => [customerForm, orderForm]);
	const saving = recordFormActions(both, kit);

	const customerFields: FieldSpec<Customer>[] = [
		{ name: 'name', label: 'Name', kind: 'text', section: 'Customer', half: true },
		{
			name: 'phone',
			label: 'Phone',
			kind: 'text',
			inputType: 'tel',
			section: 'Customer',
			half: true
		}
	];
	const orderFields: FieldSpec<Order>[] = [
		{ name: 'title', label: 'Title', kind: 'text', section: 'Order' },
		{ name: 'days', label: 'Time for it', kind: 'number', unit: 'days', section: 'Order' }
	];

	let guard = $state<LeaveGuard | null>(null);
	let closed = $state(0);
</script>

<LeaveGuard bind:this={guard} form={both} />

<div class="grid max-w-2xl gap-6">
	<div>
		<h1 class="text-lg font-semibold">Leaving a form</h1>
		<p class="text-sm text-muted-foreground">
			Nothing typed is lost: a form with open changes asks before it goes away.
		</p>
	</div>

	<Case
		title="Two forms, one Save"
		note="Change something, then open another page of the gallery or go back in the browser. Save counts the changes of both forms. The order's changes are also kept on this device: change its title, reload the page and they are back."
		frame={false}
	>
		<div class="overflow-hidden rounded-lg border border-border bg-card">
			<PageHeader title="Order 1042">
				{#snippet actions()}
					<Actions primary={saving.primary} secondary={saving.secondary} />
				{/snippet}
			</PageHeader>
			<div class="grid gap-5 p-(--pad)">
				<RecordForm form={customerForm} fields={customerFields} placement="host" />
				<RecordForm form={orderForm} fields={orderFields} placement="host" />
			</div>
		</div>
	</Case>

	<Case
		title="Where no page changes"
		note="A panel or a dialog that closes asks the same question itself."
	>
		<div class="flex items-center gap-3 text-sm">
			<Button variant="secondary" onclick={() => guard?.ask(() => closed++)}>Close the panel</Button
			>
			<span class="text-muted-foreground">Closed {closed} times</span>
		</div>
	</Case>
</div>
