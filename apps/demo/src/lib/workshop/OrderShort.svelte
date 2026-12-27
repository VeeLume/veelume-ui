<script lang="ts">
	/** Everything of theirs that runs out, ordered in one go. */
	import { Checkbox, Dialog, getKitContext, notify } from '@veelume/ui';
	import type { Supplier } from './suppliers';
	import { orderAll, shortagesOf } from './suppliers.svelte';
	import { amountOf } from './units';

	let { supplier, onclose }: { supplier: Supplier; onclose: () => void } = $props();

	const kit = getKitContext();
	const f = $derived(kit.format);

	// What was short when it was opened: it shrinks while it is being ordered.
	// svelte-ignore state_referenced_locally
	const all = shortagesOf(supplier);
	let left = $state<string[]>([]);
	let busy = $state(false);
	const picked = $derived(all.filter((x) => !left.includes(x.m.id)));
	const sum = $derived(picked.reduce((n, x) => n + x.cost_cents, 0));
	const under = $derived(!!supplier.least_cents && sum < supplier.least_cents);

	async function go() {
		busy = true;
		await orderAll(picked);
		notify({
			level: 'success',
			title: `${f.number(picked.length)} ${picked.length === 1 ? 'material' : 'materials'} ordered from ${supplier.name}`,
			source: 'Suppliers'
		});
		onclose();
	}
</script>

<Dialog
	open
	{onclose}
	title="Order from {supplier.name}"
	action={{ label: 'Order', onclick: go, disabled: !picked.length || under, busy }}
>
	{#each all as x (x.m.id)}
		<Checkbox
			label={x.m.name}
			hint="{amountOf(f, x.amount, x.m.unit)} for {f.money(x.cost_cents / 100)}"
			checked={!left.includes(x.m.id)}
			onchange={(on) => (left = on ? left.filter((id) => id !== x.m.id) : [...left, x.m.id])}
		/>
	{/each}
	<p>
		{#if !picked.length}
			Nothing is picked.
		{:else if under}
			Together {f.money(sum / 100)}. They take orders from {f.money(
				(supplier.least_cents ?? 0) / 100
			)}.
		{:else}
			Together {f.money(sum / 100)}.
		{/if}
	</p>
</Dialog>
