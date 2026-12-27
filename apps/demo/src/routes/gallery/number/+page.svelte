<script lang="ts">
	import { Field, NumberInput, getKitContext, parseLocaleNumber } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';

	const kit = getKitContext();

	let plain = $state<number | null>(1234.56);
	let money = $state<number | null>(123456);
	let days = $state<number | null>(28);
	let share = $state<number | null>(0.07);
	let own = $state<number | null>(null);
	let live = $state<number | null>(3);
	let wrong = $state<string | null>(null);

	const samples = ['1.234,56', '1,234.56', '1234,56', '1234.56', '1 234,56', 'abc'];
</script>

<div class="grid max-w-2xl gap-6">
	<div>
		<h1 class="text-lg font-semibold">Numbers</h1>
		<p class="text-sm text-muted-foreground">
			Typed and shown the way the region writes them. The browser's own number field follows the
			browser's language instead, and refuses a comma in an English one.
		</p>
	</div>

	<Case
		title="Typed plain, shown formatted"
		note="Enter a field: the grouping goes, since it is only in the way of typing. Leave it or press Enter and it is back. Escape puts the old number back."
	>
		<div class="grid gap-4 sm:grid-cols-2">
			<Field label="Plain" hint={`Stored: ${plain ?? 'nothing'}`}>
				<NumberInput value={plain} onchange={(n) => (plain = n)} />
			</Field>
			<Field label="Money, stored in cents" hint={`Stored: ${money ?? 'nothing'}`}>
				<NumberInput
					value={money}
					scale={100}
					format={{ style: 'currency', currency: 'EUR' }}
					onchange={(n) => (money = n)}
				/>
			</Field>
			<Field label="Whole days" hint={`Stored: ${days ?? 'nothing'}`}>
				<NumberInput
					value={days}
					unit="days"
					format={{ maximumFractionDigits: 0 }}
					onchange={(n) => (days = n)}
				/>
			</Field>
			<Field label="A share, typed as percent" hint={`Stored: ${share ?? 'nothing'}`}>
				<NumberInput
					value={share}
					format={{ style: 'percent', maximumFractionDigits: 2 }}
					onchange={(n) => (share = n)}
				/>
			</Field>
		</div>
	</Case>

	<Case
		title="Inherited, heard while typing, no number"
		note="An empty field shows faintly what applies instead. Text that is no number stays and is marked: it never turns into an empty field."
	>
		<div class="grid gap-4 sm:grid-cols-3">
			<Field label="Discount" hint={own == null ? 'As in 2026' : 'Its own'}>
				<NumberInput
					value={own}
					inherited={0.045}
					format={{ style: 'percent', maximumFractionDigits: 2 }}
					onchange={(n) => (own = n)}
				/>
			</Field>
			<Field label="Pieces" hint={`Together ${kit.format.number((live ?? 0) * 12)}`}>
				<NumberInput value={live} oninput={(n) => (live = n)} />
			</Field>
			<Field label="Type a word" error={wrong}>
				<NumberInput
					value={7}
					onunreadable={(why) => (wrong = why)}
					onleave={() => (wrong = null)}
				/>
			</Field>
		</div>
	</Case>

	<Case title="Off">
		<div class="w-48"><NumberInput label="Off" value={42} disabled /></div>
	</Case>

	<Case
		title="What each region reads"
		note="Which sign groups and which one starts the decimals is asked of the browser for each region."
	>
		<table class="w-full text-sm tabular-nums">
			<thead>
				<tr class="text-left text-xs text-muted-foreground">
					<th class="pb-1 font-normal">Typed</th>
					<th class="pb-1 font-normal">In Germany</th>
					<th class="pb-1 font-normal">In the United States</th>
				</tr>
			</thead>
			<tbody>
				{#each samples as s (s)}
					<tr class="border-t border-border">
						<td class="py-1">{s}</td>
						{#each ['de-DE', 'en-US'] as region (region)}
							{@const n = parseLocaleNumber(s, region)}
							<td class="py-1 {n === null ? 'text-muted-foreground' : ''}">{n ?? 'No number'}</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</Case>
</div>
