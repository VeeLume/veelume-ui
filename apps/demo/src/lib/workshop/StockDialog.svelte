<script lang="ts">
	/** How much of a material: taken out, ordered, or counted again. */
	import { Dialog, Field, NumberInput, Select, getKitContext, notify } from '@veelume/ui';
	import { isDone } from './orders';
	import { offerOf, type Material } from './stock';
	import { count, orderMore, take, type Doing } from './stock.svelte';
	import { orders } from './store.svelte';
	import { amountOf } from './units';

	let {
		material: m,
		doing,
		onclose
	}: { material: Material; doing: Doing; onclose: () => void } = $props();

	const kit = getKitContext();
	const f = $derived(kit.format);

	// It lives as long as it is open, for the one it was opened for.
	// svelte-ignore state_referenced_locally
	const start = { m, usual: offerOf(m) };
	let supplier = $state(start.usual.supplier);
	let amount = $state<number | null>(null);
	let whatFor = $state('');
	let busy = $state(false);

	const offer = $derived(m.offers.find((o) => o.supplier === supplier) ?? start.usual);
	const open = $derived(orders.all.filter((o) => !isDone(o)));

	const words = $derived(
		{
			take: { title: `Take out ${m.name}`, verb: 'Take out', field: 'How much?' },
			order: { title: `Order ${m.name}`, verb: 'Order', field: 'How much?' },
			count: { title: `Count ${m.name}`, verb: 'Store the count', field: 'How much is there?' }
		}[doing]
	);
	const wrong = $derived.by(() => {
		if (amount === null) return null;
		if (doing === 'count') return amount < 0 ? 'Enter 0 or more' : null;
		if (amount <= 0) return 'Enter an amount above 0';
		if (doing === 'take' && amount > m.stock)
			return `Only ${amountOf(f, m.stock, m.unit)} are there`;
		if (doing === 'order' && amount < offer.least)
			return `They sell no less than ${amountOf(f, offer.least, m.unit)}`;
		return null;
	});
	const hint = $derived(
		doing === 'order'
			? amount
				? `Comes to ${f.money((amount * offer.price_cents) / 100)}.`
				: `At least ${amountOf(f, offer.least, m.unit)}, at ${f.money(offer.price_cents / 100)} each.`
			: `${amountOf(f, m.stock, m.unit)} by the books.`
	);

	async function go() {
		if (amount === null) return;
		busy = true;
		if (doing === 'take') {
			await take(
				m,
				amount,
				open.find((o) => o.id === whatFor)
			);
		} else if (doing === 'count') await count(m, amount);
		else {
			await orderMore(m, supplier, amount);
			notify({
				level: 'success',
				title: `${amountOf(f, amount, m.unit)} ordered from ${supplier}`,
				source: 'Stock'
			});
		}
		onclose();
	}
</script>

<Dialog
	open
	{onclose}
	title={words.title}
	action={{ label: words.verb, onclick: go, disabled: amount === null || !!wrong, busy }}
>
	{#if doing === 'order'}
		<Field label="Supplier" hint="Here in {f.number(offer.days)} days.">
			<Select
				value={supplier}
				onchange={(v) => (supplier = v)}
				options={m.offers.map((o) => ({ value: o.supplier, label: o.supplier }))}
			/>
		</Field>
	{/if}
	<Field label={words.field} {hint} error={wrong}>
		<NumberInput value={amount} oninput={(v) => (amount = v)} unit={m.unit} />
	</Field>
	{#if doing === 'take'}
		<Field label="Which order is it for?" optional>
			<Select
				value={whatFor}
				onchange={(v) => (whatFor = v)}
				options={[
					{ value: '', label: 'None' },
					...open.map((o) => ({ value: o.id, label: `${o.title}, ${o.customer}` }))
				]}
			/>
		</Field>
	{/if}
</Dialog>
