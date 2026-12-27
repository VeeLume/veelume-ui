<script lang="ts">
	/** Where somebody has to be, day by day and the past folded away after it, and
	 *  beside it the one that is open. */
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import {
		NothingYet,
		Page,
		PageHeader,
		Placeholder,
		Surface,
		createBrowseState,
		getKitContext,
		type Row
	} from '@veelume/ui';
	import { keys } from '$lib/keys';
	import AppointmentRecord from '$lib/workshop/AppointmentRecord.svelte';
	import MoveAppointment from '$lib/workshop/MoveAppointment.svelte';
	import NewAppointment from '$lib/workshop/NewAppointment.svelte';
	import {
		KINDS,
		byTime,
		clashesOf,
		isPast,
		titleOf,
		type Appointment,
		type Kind
	} from '$lib/workshop/appointments';
	import {
		appointmentActions,
		appointmentHref,
		appointments
	} from '$lib/workshop/appointments.svelte';
	import { PEOPLE } from '$lib/workshop/orders';
	import { orders } from '$lib/workshop/store.svelte';
	import { at, dayName } from '$lib/workshop/units';

	void orders.prefetch();

	const kit = getKitContext();
	const f = $derived(kit.format);

	const id = $derived(page.params.id ?? null);
	const appointment = $derived(id ? appointments.byKey(id) : undefined);

	const browse = createBrowseState({
		q: { kind: 'text' },
		kind: { kind: 'many' },
		who: { kind: 'many' },
		only: { kind: 'many' }
	});

	const PAST = 'Past';
	type DayRow = Row & { a: Appointment };

	const descriptor = $derived({
		sources: () => appointments.all,
		derive: (all: Appointment[]): DayRow[] =>
			all
				.toSorted(
					(a, b) =>
						Number(isPast(a)) - Number(isPast(b)) || (isPast(a) ? byTime(b, a) : byTime(a, b))
				)
				.map((a) => ({
					key: a.id,
					title: titleOf(a),
					subtitle: a.people.length ? f.list(a.people) : 'Nobody goes yet',
					trailing: isPast(a) ? f.date(a.day, 'short') : f.time(at(a.day, a.from)),
					badge: a.off
						? 'Called off'
						: !isPast(a) && clashesOf(a, all).length
							? { label: 'Overlaps', tone: 'warning' as const }
							: undefined,
					href: appointmentHref(a.id, page.url.search),
					a
				})),
		searchIn: (r: DayRow) => [r.title, r.a.place, ...r.a.people],
		facets: [
			{
				id: 'who',
				label: 'Who goes',
				mode: 'many' as const,
				options: PEOPLE.map((p) => ({
					value: p,
					label: p,
					test: (r: DayRow) => r.a.people.includes(p)
				}))
			},
			{
				id: 'kind',
				label: 'Kind',
				mode: 'many' as const,
				options: (Object.keys(KINDS) as Kind[]).map((k) => ({
					value: k,
					label: KINDS[k].label,
					test: (r: DayRow) => r.a.kind === k
				}))
			},
			{
				id: 'only',
				label: 'Only those',
				mode: 'many' as const,
				options: [
					{ value: 'nobody', label: 'Nobody goes to', test: (r: DayRow) => !r.a.people.length },
					{
						value: 'twice',
						label: 'That overlap',
						test: (r: DayRow) => clashesOf(r.a, appointments.all).length > 0
					}
				]
			}
		],
		groupBy: [
			{
				key: (r: DayRow) => (isPast(r.a) ? PAST : r.a.day),
				label: (day: string) => (day === PAST ? PAST : dayName(f, day)),
				folded: (day: string) => day === PAST
			}
		]
	});

	const open = (next: string | null) =>
		goto(
			next
				? appointmentHref(next, page.url.search)
				: `/workshop/planning/appointments${page.url.search}`
		);
	let making = $state(false);
	let moving = $state<string | null>(null);
	const moved = $derived(moving ? appointments.byKey(moving) : undefined);
	const actionsFor = (a: Appointment) =>
		appointmentActions(a, {
			gone: (which) => {
				if (which === id) void open(null);
			},
			move: (which) => (moving = which.id)
		});
</script>

<Page>
	<PageHeader title="Appointments" />
	<Surface.Root {descriptor} {browse} selected={id}>
		<Surface.Split>
			{#snippet list()}
				<Surface.List
					status={appointments.status}
					error={appointments.error}
					onrefresh={() => appointments.refresh()}
					menu={(r: DayRow) => {
						const { next, further } = actionsFor(r.a);
						return next ? [next, ...further] : further;
					}}
					action={{
						label: 'New appointment',
						icon: 'add',
						shortcut: keys.newAppointment,
						onclick: () => (making = true)
					}}
				>
					{#snippet empty()}
						<NothingYet title="Nobody has to be anywhere" icon="calendar" />
					{/snippet}
				</Surface.List>
			{/snippet}
			{#snippet detail()}
				<Surface.Pane>
					{#if appointment}
						{#key appointment.id}
							<AppointmentRecord
								{appointment}
								search={page.url.search}
								onback={() => open(null)}
								{...actionsFor(appointment)}
							/>
						{/key}
					{:else if id && appointments.status === 'ready'}
						<Placeholder>This appointment no longer exists.</Placeholder>
					{:else}
						<Placeholder>Pick an appointment.</Placeholder>
					{/if}
				</Surface.Pane>
			{/snippet}
		</Surface.Split>
	</Surface.Root>
</Page>

{#if making}
	<NewAppointment
		onclose={() => (making = false)}
		onmade={(made) => {
			making = false;
			void open(made);
		}}
	/>
{/if}
{#if moved}
	{#key moved.id}<MoveAppointment appointment={moved} onclose={() => (moving = null)} />{/key}
{/if}
