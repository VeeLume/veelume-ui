<script lang="ts">
	/**
	 * The workshop's orders by when they are due, the delivered ones folded away after
	 * them, and beside them the one that is open.
	 */
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import {
		DateInput,
		Dialog,
		Field,
		NothingYet,
		Page,
		PageHeader,
		Placeholder,
		Surface,
		TextInput,
		createBrowseState,
		getKitContext,
		type Action,
		type Row
	} from '@veelume/ui';
	import { keys } from '$lib/keys';
	import NewOrder from '$lib/workshop/NewOrder.svelte';
	import OrderRecord from '$lib/workshop/OrderRecord.svelte';
	import {
		CUSTOMERS,
		STEPS,
		WHEN,
		isDone,
		priceOf,
		whenDue,
		type Order,
		type When
	} from '$lib/workshop/orders';
	import {
		furtherActions,
		hold,
		nextStep,
		orderHref,
		orders,
		showOrders
	} from '$lib/workshop/store.svelte';

	const kit = getKitContext();
	const f = $derived(kit.format);

	const id = $derived(page.params.id ?? null);
	const view = $derived(page.params.view ?? 'overview');
	const order = $derived(id ? orders.byKey(id) : undefined);

	const browse = createBrowseState({
		q: { kind: 'text' },
		step: { kind: 'many' },
		customer: { kind: 'many' },
		only: { kind: 'many' },
		sort: { kind: 'one', default: 'due', narrows: false }
	});

	const OPEN = 'Open';
	const DONE = 'Delivered';

	type OrderRow = Row & { order: Order };
	const text = (a: string | null, b: string | null) => (a ?? '9').localeCompare(b ?? '9');

	const descriptor = $derived({
		sources: () => orders.all,
		derive: (all: Order[]): OrderRow[] =>
			all.map((o) => {
				const day = isDone(o) ? o.delivered : o.due;
				return {
					key: o.id,
					title: o.title,
					subtitle: o.customer,
					trailing: day ? f.date(day, 'short') : undefined,
					badge: isDone(o)
						? undefined
						: o.waiting
							? { label: 'Waiting', tone: 'warning' as const }
							: STEPS[o.step].label,
					href: orderHref(o.id, view, page.url.search),
					order: o
				};
			}),
		searchIn: (r: OrderRow) => [r.title, r.order.customer, r.key],
		facets: [
			{
				id: 'step',
				label: 'Step',
				mode: 'many' as const,
				options: STEPS.map((s, i) => ({
					value: String(i),
					label: s.label,
					test: (r: OrderRow) => r.order.step === i
				}))
			},
			{
				id: 'only',
				label: 'Only those',
				mode: 'many' as const,
				options: [
					{
						value: 'waiting',
						label: 'Waiting for something',
						test: (r: OrderRow) => !!r.order.waiting
					},
					{
						value: 'nobody',
						label: 'With nobody on them',
						test: (r: OrderRow) => !r.order.people.length
					}
				]
			},
			{
				id: 'customer',
				label: 'Customer',
				mode: 'many' as const,
				options: CUSTOMERS.toSorted().map((c) => ({
					value: c,
					label: c,
					test: (r: OrderRow) => r.order.customer === c
				}))
			}
		],
		sorts: [
			{
				value: 'due',
				label: 'Due first',
				// Of the delivered ones the latest is wanted first.
				compare: (a: OrderRow, b: OrderRow) =>
					Number(isDone(a.order)) - Number(isDone(b.order)) ||
					(isDone(a.order)
						? text(b.order.delivered, a.order.delivered)
						: text(a.order.due, b.order.due))
			},
			{
				value: 'price',
				label: 'Highest price',
				compare: (a: OrderRow, b: OrderRow) => priceOf(b.order) - priceOf(a.order)
			},
			{
				value: 'customer',
				label: 'Customer',
				compare: (a: OrderRow, b: OrderRow) => text(a.order.customer, b.order.customer)
			}
		],
		// Headings by date only while the dates are in order.
		groupBy: [
			{
				key: (r: OrderRow) =>
					isDone(r.order) ? DONE : browse.values.sort === 'due' ? whenDue(r.order) : OPEN,
				label: (which: string) => WHEN[which as When] ?? which,
				folded: (which: string) => which === DONE
			}
		]
	});

	const open = (next: string | null) =>
		next ? goto(orderHref(next, 'overview', page.url.search)) : showOrders(page.url.search);

	const further = (o: Order) =>
		furtherActions(o, {
			// Deleted from its row while another is open, that one stays.
			open: (next) => {
				if (next || o.id === id) void open(next);
			},
			ask: (which) => {
				waitingFor = '';
				until = null;
				holding = which;
			}
		});
	const everything = (o: Order): Action[] => {
		const next = nextStep(o);
		return next ? [next, ...further(o)] : further(o);
	};

	let making = $state(false);

	let holding = $state.raw<Order | null>(null);
	let waitingFor = $state('');
	let until = $state<string | null>(null);
	let busy = $state(false);
	async function putOnHold() {
		if (!holding) return;
		busy = true;
		await hold(holding, waitingFor.trim(), until);
		busy = false;
		holding = null;
	}
</script>

<Page>
	<PageHeader title="Orders" />
	<Surface.Root {descriptor} {browse} selected={id}>
		<Surface.Split>
			{#snippet list()}
				<Surface.List
					status={orders.status}
					error={orders.error}
					onrefresh={() => orders.refresh()}
					menu={(r: OrderRow) => everything(r.order)}
					action={{
						label: 'New order',
						icon: 'add',
						shortcut: keys.newOrder,
						onclick: () => (making = true)
					}}
				>
					{#snippet empty()}
						<NothingYet title="No orders" icon="tasks" />
					{/snippet}
				</Surface.List>
			{/snippet}
			{#snippet detail()}
				<Surface.Pane>
					{#if order}
						{#key order.id}
							<OrderRecord
								{order}
								{view}
								href={(v) => orderHref(order.id, v, page.url.search)}
								onback={() => open(null)}
								next={nextStep(order)}
								further={further(order)}
							/>
						{/key}
					{:else if id && orders.status === 'ready'}
						<Placeholder>Order {id} no longer exists.</Placeholder>
					{:else}
						<Placeholder>Pick an order.</Placeholder>
					{/if}
				</Surface.Pane>
			{/snippet}
		</Surface.Split>
	</Surface.Root>
</Page>

{#if making}
	<NewOrder
		onclose={() => (making = false)}
		onmade={(made) => {
			making = false;
			void open(made);
		}}
	/>
{/if}

<Dialog
	open={!!holding}
	onclose={() => (holding = null)}
	title="Put {holding?.title ?? ''} on hold"
	action={{ label: 'Put on hold', onclick: putOnHold, disabled: !waitingFor.trim(), busy }}
>
	<Field label="What is it waiting for?">
		<TextInput value={waitingFor} oninput={(v) => (waitingFor = v)} />
	</Field>
	<Field label="Expected on" optional>
		<DateInput value={until} onchange={(v) => (until = v)} />
	</Field>
</Dialog>
