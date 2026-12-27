<script lang="ts">
	import { Button, Select, Settings } from '@veelume/ui';
	import Looks from '$lib/workshop/Looks.svelte';
	import SetUp from '$lib/workshop/SetUp.svelte';
	import { people, user } from '$lib/workshop/house.svelte';

	let settingUp = $state(false);
</script>

<Settings.Page title="You and this device">
	<Settings.Section>
		<Settings.Row label="Who you are" hint="Prices can only be changed by the owner.">
			<Select
				label="Who you are"
				options={people}
				value={user.name}
				onchange={(v) => (user.name = v)}
			/>
		</Settings.Row>
	</Settings.Section>
	<Looks />
	<Settings.Accessibility />
	<Settings.Section>
		<Settings.Row label="First start" hint="Asks the questions of the first start once more.">
			<Button variant="secondary" onclick={() => (settingUp = true)}>Set up again</Button>
		</Settings.Row>
	</Settings.Section>
</Settings.Page>

{#if settingUp}<SetUp open onclose={() => (settingUp = false)} />{/if}
