<script lang="ts">
	/** Two switches, and a permission that the browser gives and takes. */
	import {
		Button,
		Notice,
		RecordForm,
		Settings,
		createRecordForm,
		type FieldSpec
	} from '@veelume/ui';
	import { house, type House } from '$lib/workshop/house.svelte';
	import { orders } from '$lib/workshop/store.svelte';
	import { isLate } from '$lib/workshop/orders';

	const fields: FieldSpec<House>[] = [
		{
			name: 'count_late',
			label: 'Late orders',
			kind: 'boolean'
		},
		{
			name: 'count_short',
			label: 'Material to order',
			kind: 'boolean'
		}
	];
	const form = createRecordForm<House>({
		saves: 'as-you-go',
		record: () => house.now,
		save: house.save
	});

	const can = 'Notification' in window;
	let allowed = $state(can ? Notification.permission : 'denied');
	/** The browser may be told otherwise while this is open. */
	const look = () => can && (allowed = Notification.permission);

	const ask = async () => (allowed = await Notification.requestPermission());
	async function show() {
		await orders.prefetch();
		const late = orders.all.filter(isLate).length;
		new Notification(house.now.name, {
			body: late === 1 ? '1 order is late' : `${late} orders are late`
		});
	}
</script>

<svelte:window onfocus={look} />

<Settings.Page title="Reminders">
	<Settings.Section title="Counted in the sidebar"><RecordForm {form} {fields} /></Settings.Section>
	<Settings.Section
		title="Messages on this device"
		description="They also reach you while another window is in front."
	>
		{#if !can}
			<Notice>This browser cannot show messages.</Notice>
		{:else if allowed === 'denied'}
			<Notice tone="warning" title="The browser holds them back">
				Allow notifications for this page in the browser, beside its address.
			</Notice>
		{:else if allowed === 'granted'}
			<Settings.Row label="Allowed" hint="Try it with the orders that are late.">
				<Button variant="secondary" onclick={show}>Show one</Button>
			</Settings.Row>
		{:else}
			<Settings.Row label="Not allowed yet" hint="The browser will ask you.">
				<Button variant="secondary" onclick={ask}>Allow messages</Button>
			</Settings.Row>
		{/if}
	</Settings.Section>
</Settings.Page>
