<script lang="ts">
	/** Only for the owner. Everybody else is told so, and can ask. */
	import { NeedsPermission, RecordForm, Settings, createRecordForm } from '@veelume/ui';
	import {
		OWNER,
		house,
		houseChecks,
		priceFields,
		user,
		type House
	} from '$lib/workshop/house.svelte';
	import { wait } from '$lib/workshop/wait';

	const form = createRecordForm<House>({
		saves: 'as-you-go',
		record: () => house.now,
		checks: houseChecks,
		save: house.save
	});
	let asked = $state(false);
</script>

<Settings.Page title="Prices" wide={!user.isOwner}>
	{#if user.isOwner}
		<RecordForm {form} fields={priceFields} />
	{:else}
		<NeedsPermission
			title="Prices are for the owner"
			note={asked
				? `${OWNER} was asked and can let you in.`
				: `You are ${user.name}. ${OWNER} can change them, or let you do it.`}
			action={asked
				? undefined
				: {
						label: `Ask ${OWNER}`,
						icon: 'key',
						onclick: async () => {
							await wait();
							asked = true;
						}
					}}
		/>
	{/if}
</Settings.Page>
