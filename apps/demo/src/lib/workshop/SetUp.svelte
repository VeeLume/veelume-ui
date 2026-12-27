<script lang="ts">
	/** The first start. Nothing is stored before the end, except how it looks. */
	import {
		RadioGroup,
		RecordForm,
		WizardDialog,
		createRecordForm,
		type WizardStep
	} from '@veelume/ui';
	import Looks from './Looks.svelte';
	import {
		OWNER,
		begun,
		house,
		houseChecks,
		people,
		priceFields,
		shopFields,
		user,
		type House
	} from './house.svelte';

	let { open, onclose }: { open: boolean; onclose: () => void } = $props();

	const form = createRecordForm<House>({
		record: () => house.now,
		checks: houseChecks,
		save: house.save
	});
	let me = $state(user.name);
	let problem = $state<string>();
	const right = (...names: (keyof House)[]) =>
		names.every((n) => !form.problems[n] && form.value[n] !== '' && form.value[n] !== null);

	const steps = $derived<WizardStep[]>([
		{
			id: 'who',
			title: 'Who are you?',
			note: 'The app shows what you may change. You can switch to somebody else later.',
			step: whoStep
		},
		{
			id: 'shop',
			title: 'Your workshop',
			note: 'Everything here can be changed in the settings.',
			canContinue: () => right('name'),
			step: shopStep
		},
		// Only the owner sets prices, so nobody else is asked for them.
		...(me === OWNER
			? [
					{
						id: 'prices',
						title: 'What work costs',
						tag: 'Owner',
						note: 'An order without an agreed price is worked out from its items and these values.',
						canContinue: () => right('rate_cents', 'vat', 'days_to_pay'),
						step: priceStep
					}
				]
			: []),
		{
			id: 'looks',
			title: 'How it looks',
			note: 'This counts for this device only, and you see it at once.',
			step: looksStep
		}
	]);

	function leave() {
		begun.value = true;
		problem = undefined;
		onclose();
	}
	async function finish() {
		problem = undefined;
		if (form.dirty && !(await form.submit())) {
			problem = navigator.onLine
				? 'The workshop could not be stored. Try again.'
				: 'There is no connection, so the workshop could not be stored. Try again.';
			return;
		}
		user.name = me;
		leave();
	}
	function skip() {
		form.reset();
		me = user.name;
		leave();
	}
</script>

{#snippet whoStep()}
	<RadioGroup options={people} value={me} onchange={(v) => (me = v)} />
{/snippet}
{#snippet shopStep()}<RecordForm {form} fields={shopFields} placement="host" />{/snippet}
{#snippet priceStep()}<RecordForm {form} fields={priceFields} placement="host" />{/snippet}
{#snippet looksStep()}<Looks />{/snippet}

<WizardDialog
	{open}
	onclose={skip}
	label="Set up the workshop"
	{steps}
	onfinish={finish}
	onskip={skip}
	busy={form.saving}
	{problem}
/>
