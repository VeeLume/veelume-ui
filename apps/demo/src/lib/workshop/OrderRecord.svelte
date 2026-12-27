<script lang="ts">
	/** One order: how far it is, what goes into it, and what has happened to it. */
	import {
		Actions,
		Chips,
		EditableRows,
		Facts,
		LeaveGuard,
		Notice,
		PageHeader,
		RecordForm,
		Section,
		ShareBar,
		ShortList,
		StepProgress,
		Surface,
		createRecordForm,
		getKitContext,
		notify,
		recordFormActions,
		type Action,
		type ExplainRow,
		type Fact
	} from '@veelume/ui';
	import { rate } from './house.svelte';
	import { itemChecks, itemFields, orderChecks, orderFields } from './fields';
	import {
		PEOPLE,
		STEPS,
		isDone,
		isLate,
		material,
		priceOf,
		workedOut,
		type Item,
		type Order
	} from './orders';
	import { goOn, orders } from './store.svelte';
	import { amountOf } from './units';

	let {
		order,
		view,
		href,
		onback,
		next,
		further
	}: {
		order: Order;
		view: string;
		href: (view: string) => string;
		onback: () => void;
		next?: Action;
		further: Action[];
	} = $props();

	const kit = getKitContext();
	const f = $derived(kit.format);
	const euros = (cents: number) => f.money(cents / 100, 'EUR');
	const save = (patch: Partial<Order>) => orders.save(order.id, patch);
	const done = $derived(isDone(order));

	// ── changing it ──────────────────────────────────────────────────────────
	const form = createRecordForm<Order>({
		record: () => order,
		checks: orderChecks,
		save: (patch) => save(patch)
	});
	const saving = recordFormActions(form, kit);
	let guard = $state<LeaveGuard>();
	let editing = $state(false);
	// The form stands where the overview is, so another view ends it.
	$effect(() => {
		if (view !== 'overview') editing = false;
	});
	async function store() {
		if (!(await form.submit())) return;
		editing = false;
		notify({ level: 'success', title: `${order.title} saved`, source: 'Orders' });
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
	const priced: ExplainRow[] = $derived([
		{ label: `Material, ${f.number(order.items.length)} items`, value: euros(material(order)) },
		{
			label: `Work, ${f.number(order.planned)} hours at ${euros(rate())}`,
			value: euros(order.planned * rate())
		},
		{ label: 'Worked out', value: euros(workedOut(order)), as: 'sum' },
		...(order.price_cents === null
			? []
			: [{ label: 'Agreed on', value: euros(order.price_cents), as: 'sum' as const }])
	]);
	const facts: Fact[] = $derived([
		{ label: 'Customer', value: order.customer },
		{ label: 'Number', value: order.id },
		done
			? { label: 'Delivered', value: order.delivered && f.date(order.delivered, 'full') }
			: { label: 'Due', value: order.due && f.date(order.due, 'full') },
		{ label: 'Price', value: euros(priceOf(order)), explain: priced },
		...(isLate(order)
			? [{ label: 'Status', badge: { label: 'Late', tone: 'destructive' as const } }]
			: [])
	]);

	const put = (items: Item[]) => save({ items });
	const inWords = (i: Item) => {
		const amount = amountOf(f, i.amount ?? 0, i.unit);
		return i.price_cents === null
			? { subtitle: `${amount}, no price yet` }
			: {
					subtitle: `${amount} at ${euros(i.price_cents)}`,
					trailing: euros((i.amount ?? 0) * i.price_cents)
				};
	};
	/** What went into a delivered order, which nobody changes any more. */
	const used = $derived(order.items.map((i) => ({ key: i.id, title: i.what, ...inWords(i) })));
	const history = $derived(
		order.history
			.toReversed()
			.map((h, i) => ({ key: String(i), title: h.what, trailing: f.date(h.at, 'full') }))
	);
</script>

<LeaveGuard bind:this={guard} {form} />

<PageHeader
	title={order.title}
	{onback}
	{view}
	views={[
		{ value: 'overview', label: 'Overview', icon: 'info', href: href('overview') },
		{
			value: 'items',
			label: 'Items',
			icon: 'stock',
			count: order.items.length,
			href: href('items')
		},
		{ value: 'history', label: 'History', icon: 'history', href: href('history') }
	]}
>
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
		<Section><RecordForm {form} fields={orderFields} placement="host" /></Section>
	{:else if view === 'items'}
		<Section
			flush
			title="Material"
			note={order.items.length
				? `Together ${euros(material(order))}`
				: 'Nothing goes into it yet, so its price is the work alone.'}
		>
			{#if done}
				<ShortList rows={used} limit={used.length} />
			{:else}
				<EditableRows
					label="Items"
					rows={order.items}
					key={(i) => i.id}
					fields={itemFields}
					checks={itemChecks}
					line={inWords}
					save={(item, patch) =>
						put(order.items.map((i) => (i.id === item.id ? { ...i, ...patch } : i)))}
					move={(item, to) =>
						put(order.items.filter((i) => i.id !== item.id).toSpliced(to, 0, item))}
					remove={(item) => put(order.items.filter((i) => i.id !== item.id))}
					add={{
						label: 'Add an item',
						empty: () => ({ id: '', what: '', amount: 1, unit: 'pieces', price_cents: null }),
						save: async (item) => {
							const added = { ...item, id: crypto.randomUUID() };
							await put([...order.items, added]);
							return added;
						}
					}}
				/>
			{/if}
		</Section>
	{:else if view === 'history'}
		<Section flush><ShortList rows={history} limit={history.length} /></Section>
	{:else}
		<Section>
			<StepProgress steps={STEPS} current={order.step} label={order.title} />
		</Section>
		{#if order.waiting}
			<Section>
				<Notice
					tone="warning"
					title="Waiting for {order.waiting}"
					actions={[{ label: 'Go on with it', onclick: () => goOn(order) }]}
				>
					{order.waiting_until
						? `Expected on ${f.date(order.waiting_until, 'full')}.`
						: 'Nobody knows until when.'}
				</Notice>
			</Section>
		{/if}
		<Section
			title="Details"
			action={done ? undefined : { label: 'Edit', icon: 'edit', onclick: () => (editing = true) }}
		>
			<Facts {facts} />
		</Section>
		<Section title="Hours">
			<ShareBar
				value={order.hours}
				total={order.planned || 1}
				label="Hours worked"
				text="{f.number(order.hours)} of {f.number(order.planned)} planned"
			/>
		</Section>
		<Section title={done ? 'Who worked on it' : 'Who works on it'}>
			<Chips
				label="Who works on it"
				items={order.people.map((p) => ({ key: p, label: p }))}
				onremove={done
					? undefined
					: (who) => void save({ people: order.people.filter((p) => p !== who) })}
				empty="Nobody yet"
				add={done
					? undefined
					: {
							label: 'Add somebody',
							options: PEOPLE.filter((p) => !order.people.includes(p)).map((p) => ({
								value: p,
								label: p
							})),
							onpick: (who) => void save({ people: [...order.people, who] })
						}}
			/>
		</Section>
		{#if order.note}<Section title="Note"><p>{order.note}</p></Section>{/if}
	{/if}
</Surface.PaneBody>
