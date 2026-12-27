<script lang="ts">
	/** One appointment: when, where, who goes, and what else is on that day. */
	import {
		Actions,
		Chips,
		Facts,
		LeaveGuard,
		Notice,
		PageHeader,
		RecordForm,
		Section,
		ShortList,
		Surface,
		createRecordForm,
		getKitContext,
		notify,
		recordFormActions,
		type Action,
		type Fact
	} from '@veelume/ui';
	import {
		KINDS,
		appointmentChecks,
		appointmentFields,
		byTime,
		clashesOf,
		lengthOf,
		titleOf,
		type Appointment
	} from './appointments';
	import { appointmentHref, appointments } from './appointments.svelte';
	import { PEOPLE, isDone } from './orders';
	import { orderHref, orders } from './store.svelte';
	import { at } from './units';

	let {
		appointment: a,
		search,
		onback,
		next,
		further
	}: {
		appointment: Appointment;
		/** What the list is narrowed to, for the way to another one. */
		search: string;
		onback: () => void;
		next?: Action;
		further: Action[];
	} = $props();

	const kit = getKitContext();
	const f = $derived(kit.format);
	const save = (patch: Partial<Appointment>) => appointments.save(a.id, patch);
	const time = (which: Appointment, end: 'from' | 'until' = 'from') =>
		f.time(at(which.day, which[end]));

	// ── changing it ──────────────────────────────────────────────────────────
	const form = createRecordForm<Appointment>({
		record: () => a,
		checks: appointmentChecks,
		save: (patch) => save(patch)
	});
	const saving = recordFormActions(form, kit);
	let guard = $state<LeaveGuard>();
	let editing = $state(false);
	async function store() {
		if (!(await form.submit())) return;
		editing = false;
		notify({ level: 'success', title: `${titleOf(a)} saved`, source: 'Appointments' });
	}
	const cancel: Action = $derived({
		label: kit.labels.cancel(),
		icon: 'close',
		onclick: () =>
			guard?.ask(() => {
				form.reset();
				editing = false;
			})
	});

	// ── what it shows ────────────────────────────────────────────────────────
	const order = $derived(a.order ? orders.byKey(a.order) : undefined);
	const facts: Fact[] = $derived([
		{ label: 'Day', value: f.date(a.day, { weekday: 'long', day: 'numeric', month: 'long' }) },
		{ label: 'Time', value: `${time(a)} to ${time(a, 'until')}` },
		{ label: 'Takes', value: f.duration(lengthOf(a) * 60_000) },
		{ label: 'Place', value: a.place },
		{
			label: 'Order',
			value: order?.title,
			href: order ? orderHref(order.id, 'overview', '') : undefined
		}
	]);
	const clashes = $derived(clashesOf(a, appointments.all));
	const sameDay = $derived(
		appointments.all.filter((b) => b.day === a.day && b.id !== a.id && !b.off).sort(byTime)
	);
</script>

<LeaveGuard bind:this={guard} {form} />

<PageHeader title={titleOf(a)} {onback}>
	{#snippet actions()}
		{#if editing}
			<Actions primary={{ ...saving.primary, onclick: store }} secondary={[cancel]} />
		{:else}
			<Actions primary={next} overflow={further} />
		{/if}
	{/snippet}
</PageHeader>

<Surface.PaneBody flush>
	{#if editing}
		<Section>
			<RecordForm
				{form}
				fields={appointmentFields(orders.all.filter((o) => !isDone(o) || o.id === a.order))}
				placement="host"
			/>
		</Section>
	{:else}
		{#if a.off || clashes.length}
			<Section>
				{#if a.off}<Notice title="It was called off" />{/if}
				{#each clashes as c (c.with.id)}
					<Notice
						tone="warning"
						title="{f.list(c.who)} {c.who.length === 1 ? 'is' : 'are'} needed twice"
						actions={[{ label: 'Open the other one', href: appointmentHref(c.with.id, search) }]}
					>
						{titleOf(c.with)} is from {time(c.with)} to {time(c.with, 'until')} on the same day.
					</Notice>
				{/each}
			</Section>
		{/if}
		<Section
			title="Details"
			action={{ label: 'Edit', icon: 'edit', onclick: () => (editing = true) }}
		>
			<Facts {facts} />
		</Section>
		<Section title={a.done ? 'Who was there' : 'Who goes'}>
			<Chips
				label="Who goes"
				items={a.people.map((p) => ({ key: p, label: p }))}
				onremove={a.done
					? undefined
					: (who) => void save({ people: a.people.filter((p) => p !== who) })}
				empty="Nobody yet"
				add={a.done
					? undefined
					: {
							label: 'Add somebody',
							options: PEOPLE.filter((p) => !a.people.includes(p)).map((p) => ({
								value: p,
								label: p
							})),
							onpick: (who) => void save({ people: [...a.people, who] })
						}}
			/>
		</Section>
		{#if a.note}<Section title="Note"><p>{a.note}</p></Section>{/if}
		{#if sameDay.length}
			<Section flush title="On the same day">
				<ShortList
					rows={sameDay.map((b) => ({
						key: b.id,
						title: titleOf(b),
						subtitle: b.people.length ? f.list(b.people) : KINDS[b.kind].label,
						trailing: time(b),
						href: appointmentHref(b.id, search)
					}))}
				/>
			</Section>
		{/if}
	{/if}
</Surface.PaneBody>
