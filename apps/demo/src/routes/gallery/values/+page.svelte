<script lang="ts">
	import { createKitContext, englishLabels, germanLabels, type KitContext } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';

	const contexts = [
		['English', createKitContext({ messageLocale: () => 'en', formattingLocale: () => 'en-GB' })],
		['German', createKitContext({ messageLocale: () => 'de', formattingLocale: () => 'de-DE' })],
		[
			'English, German region',
			createKitContext({ messageLocale: () => 'en', formattingLocale: () => 'de-DE' })
		]
	] as const;

	const [minute, hour, day] = [60_000, 3_600_000, 86_400_000];
	const now = Date.now();
	const kinds: [string, (k: KitContext) => string][] = [
		['Count', (k) => k.format.number(3880120)],
		['Money', (k) => k.format.money(-1234.5)],
		['Percent', (k) => k.format.percent(0.84)],
		['Change', (k) => k.format.change(-0.155, 1)],
		['Amount', (k) => k.format.amount(12.5, 'kg')],
		['Date this year', (k) => k.format.date(now)],
		['Date in full', (k) => k.format.date(now, 'full')],
		['With its weekday', (k) => k.format.date(now, 'weekday')],
		['Month', (k) => k.format.date(now, 'month')],
		['Date and time', (k) => k.format.dateTime(now)],
		['Seconds ago', (k) => k.format.age(now - 9000)],
		['Minutes ago', (k) => k.format.age(now - 5 * minute)],
		['A day ago', (k) => k.format.age(now - day)],
		['A month ago', (k) => k.format.age(now - 30 * day)],
		['Duration', (k) => k.format.duration(2 * hour + 15 * minute)],
		['List', (k) => k.format.list(['Anna', 'Ben'])],
		['Long list', (k) => k.format.list(['Anna', 'Ben', 'Cem', 'Dana', 'Eli'])],
		['Missing', (k) => k.labels.notSet()]
	];

	const sample = {
		count: 3,
		shown: 12,
		total: 340,
		step: 2,
		title: 'Details',
		when: '…',
		items: 'A, B',
		value: '14'
	};
	const texts = (Object.keys(englishLabels) as (keyof typeof englishLabels)[]).map((key) => {
		const say = (set: typeof englishLabels) => {
			const when = set === germanLabels ? 'vor 5 Minuten' : '5 minutes ago';
			return (set[key] as (a: object) => string)({ ...sample, when });
		};
		return { key, en: say(englishLabels), de: say(germanLabels) };
	});
</script>

<Page
	title="Values and texts"
	intro="A view passes a value and says what kind it is. Words follow the language and figures follow the region, so the two can differ."
>
	<Case title="Values by kind" note="A missing value is a word, never a dash or a blank.">
		<div class="overflow-x-auto">
			<table class="w-full text-left text-sm">
				<thead class="text-xs text-muted-foreground">
					<tr>
						<th class="py-1.5 pr-4 font-medium">Kind</th>
						{#each contexts as [name] (name)}<th class="py-1.5 pr-4 font-medium">{name}</th>{/each}
					</tr>
				</thead>
				<tbody class="divide-y divide-border">
					{#each kinds as [kind, show] (kind)}
						<tr>
							<td class="py-1.5 pr-4 text-muted-foreground">{kind}</td>
							{#each contexts as [name, k] (name)}
								<td class="py-1.5 pr-4 whitespace-nowrap tabular-nums">{show(k)}</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</Case>

	<Case
		title="Every text of the kit"
		note="Both sets are complete. An app overrides an entry only where it words something differently."
	>
		<div class="overflow-x-auto">
			<table class="w-full text-left text-sm">
				<tbody class="divide-y divide-border">
					{#each texts as t (t.key)}
						<tr>
							<td class="py-1.5 pr-4 text-xs text-muted-foreground">{t.key}</td>
							<td class="py-1.5 pr-4">{t.en}</td>
							<td class="py-1.5">{t.de}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</Case>
</Page>
