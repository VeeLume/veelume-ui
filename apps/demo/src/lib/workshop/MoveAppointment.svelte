<script lang="ts">
	/** Another day or hour. It stays as long as it was, and says who is needed twice. */
	import { DateInput, Dialog, Field, Notice, TimeInput, getKitContext, notify } from '@veelume/ui';
	import { clashesOf, later, lengthOf, titleOf, type Appointment } from './appointments';
	import { appointments } from './appointments.svelte';
	import { at } from './units';

	let { appointment: a, onclose }: { appointment: Appointment; onclose: () => void } = $props();

	const kit = getKitContext();
	const f = $derived(kit.format);
	// svelte-ignore state_referenced_locally
	let day = $state<string | null>(a.day);
	// svelte-ignore state_referenced_locally
	let from = $state<string | null>(a.from);
	const until = $derived(from && later(from, lengthOf(a)));
	const moved = $derived(day && from && until ? { ...a, day, from, until } : null);
	const clashes = $derived(moved ? clashesOf(moved, appointments.all) : []);

	let busy = $state(false);
	async function store() {
		if (!moved) return;
		const { day, from, until } = moved;
		const before = { day: a.day, from: a.from, until: a.until };
		const { id } = a;
		busy = true;
		await appointments.save(id, { day, from, until });
		busy = false;
		notify({
			level: 'success',
			title: `${titleOf(a)} moved to ${f.date(day, 'weekday')}`,
			source: 'Appointments',
			action: { label: kit.labels.undo(), onclick: () => void appointments.save(id, before) }
		});
		onclose();
	}
</script>

<Dialog
	open
	{onclose}
	title="Move {titleOf(a)}"
	action={{
		label: 'Move it',
		onclick: store,
		disabled: !moved || (day === a.day && from === a.from),
		busy
	}}
>
	<Field label="Day"><DateInput value={day} onchange={(v) => (day = v)} /></Field>
	<Field
		label="From"
		hint={until && day ? `Until ${f.time(at(day, until))}, as long as before.` : undefined}
	>
		<TimeInput value={from} onchange={(v) => (from = v)} />
	</Field>
	{#each clashes as c (c.with.id)}
		<Notice tone="warning" title="{f.list(c.who)} would be needed twice">
			{titleOf(c.with)} is from {f.time(at(c.with.day, c.with.from))} to {f.time(
				at(c.with.day, c.with.until)
			)}.
		</Notice>
	{/each}
</Dialog>
