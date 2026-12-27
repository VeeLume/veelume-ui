<script lang="ts">
	/**
	 * The overview: what is late, how things stand, what comes next. Everything
	 * on it is counted from the two domains, nothing is kept for it.
	 *
	 * The cards are the app's, and where they stand is the user's: it is kept on this
	 * device, like the theme.
	 *
	 * It reads the year's loans whole. The Loans page holds a cut set on purpose,
	 * and a count of a cut set is wrong.
	 */
	import { onMount } from 'svelte';
	import { invoke } from '@tauri-apps/api/core';
	import {
		Actions,
		BarChart,
		Dashboard,
		FigureCard,
		LeadCard,
		LineChart,
		PageBody,
		Page,
		PageHeader,
		ShareBar,
		ShortList,
		Skeleton,
		Sparkline,
		StackedBar,
		getKitContext,
		isArrangement,
		resolveStatus,
		sampleRows,
		storedValue,
		type BarPart,
		type DashboardCard,
		type PlacedCard
	} from '@veelume/ui';
	import { m } from '$lib/i18n';
	import { deriveWorks, editions, shelf } from '$lib/library.svelte';
	import { loanStatusMap } from '$lib/loanStatus';
	import type { Loan, LoanStatus } from '$lib/fixtures/loans';

	const kit = getKitContext();
	const f = $derived(kit.format);

	const YEAR = '2026';
	let loans = $state<Loan[] | null>(null);
	let before = $state<Loan[]>([]);
	/** Only the cards about loans say so; the catalog's numbers are there. */
	let failed = $state(false);
	async function load() {
		failed = false;
		try {
			[loans, before] = await Promise.all([
				invoke<Loan[]>('loans_list', { year: YEAR }),
				invoke<Loan[]>('loans_list', { year: String(Number(YEAR) - 1) })
			]);
		} catch {
			failed = true;
		}
	}
	onMount(load);
	const failure = $derived(
		failed ? { cause: 'The loans could not be loaded', onretry: load } : undefined
	);

	const today = new Date().toISOString().slice(0, 10);
	const to = (l: Loan) => `/loans?year=${YEAR}&id=${l.id}`;

	const out = $derived(
		(loans ?? []).filter((l) => l.status === 'out').sort((a, b) => a.due_on.localeCompare(b.due_on))
	);
	const late = $derived(out.filter((l) => l.due_on < today));
	const fines = $derived((loans ?? []).reduce((sum, l) => sum + l.fine_cents, 0) / 100);

	/** By the month the loan began in. A month still to come has no value yet. */
	const months = $derived(
		Array.from({ length: 12 }, (_, i) => {
			const first = `${YEAR}-${String(i + 1).padStart(2, '0')}-01`;
			return {
				first,
				label: f.date(first, { month: 'short' }),
				title: f.date(first, { month: 'long' })
			};
		})
	);
	const finesUpTo = (list: Loan[], month: string) =>
		list.reduce((sum, l) => (l.lent_on.slice(5, 7) <= month ? sum + l.fine_cents : sum), 0) / 100;
	const finesSoFar = $derived([
		{
			label: YEAR,
			values: months.map(({ first }) =>
				first > today ? null : finesUpTo(loans ?? [], first.slice(5, 7))
			)
		},
		{
			label: String(Number(YEAR) - 1),
			values: months.map(({ first }) => finesUpTo(before, first.slice(5, 7)))
		}
	]);

	const works = $derived(deriveWorks({ editions: editions.all, shelf: shelf.all }));
	const owned = $derived(works.filter((w) => w.ownedCount > 0).length);
	const wanted = $derived(works.filter((w) => w.wantCount > 0));

	const count = (...of: LoanStatus[]) =>
		(loans ?? []).filter((l) => of.includes(l.status as LoanStatus)).length;
	// Returned and archived are both grey as badges; in one bar they would be two
	// parts nobody can tell apart, and here they mean the same.
	const states = $derived<BarPart[]>([
		{ key: 'out', label: 'Out', value: count('out'), tone: 'primary' },
		{ key: 'draft', label: 'Draft', value: count('draft'), tone: 'warning' },
		{ key: 'lost', label: 'Lost', value: count('lost'), tone: 'destructive' },
		{ key: 'closed', label: 'Closed', value: count('returned', 'archived'), tone: 'neutral' }
	]);
	const lentIn = $derived(
		months.map(({ first }) =>
			first > today
				? null
				: (loans ?? []).filter((l) => l.lent_on.slice(0, 7) === first.slice(0, 7)).length
		)
	);

	// ── the cards ────────────────────────────────────────────────────────────
	const layout = storedValue<PlacedCard[] | null>(
		'demo-home',
		null,
		(v): v is PlacedCard[] | null => v === null || isArrangement(v)
	);
	let arranging = $state(false);
	const cards = $derived<DashboardCard[]>([
		...(late.length
			? [
					{
						key: 'late',
						title: 'Longest overdue',
						sizes: ['2x1', '4x1', '3x1'] as const,
						frameless: true,
						content: longest
					}
				]
			: []),
		{ key: 'out', title: 'Out now', sizes: ['1x1', '2x1'], frameless: true, content: outNow },
		{ key: 'fines', title: 'Fines', sizes: ['1x1', '2x1'], frameless: true, content: finesNow },
		{
			key: 'year',
			title: 'Fines over the year',
			note: 'Added up, by the month the loan began in',
			sizes: ['2x2', '3x2', '4x2', '4x3'],
			failed: failure,
			content: year
		},
		{
			key: 'next',
			title: 'Back next',
			action: { label: 'All loans', href: `/loans?year=${YEAR}` },
			sizes: ['1x2', '2x2', '1x3', '3x2'],
			flush: true,
			failed: failure,
			content: next
		},
		{
			key: 'wanted',
			title: 'Wanted',
			action: { label: 'Catalog', href: '/catalog' },
			sizes: ['1x1', '1x2', '2x2', '2x1'],
			flush: true,
			content: wish
		},
		{
			key: 'states',
			title: 'How the loans stand',
			note: 'Closed ones are back or archived',
			sizes: ['2x1', '1x1', '4x1'],
			failed: failure,
			content: stand
		},
		{
			key: 'lent',
			title: 'Lent by month',
			sizes: ['2x1', '2x2', '4x1', '4x2'],
			failed: failure,
			content: lent
		},
		{ key: 'shelf', title: 'On the shelf', sizes: ['1x1', '2x1'], frameless: true, content: owns },
		{
			key: 'all',
			title: `All of ${YEAR}`,
			sizes: ['2x2', '1x2', '2x3'],
			flush: true,
			failed: failure,
			content: all
		}
	]);
	/** What is not in it can be added. */
	const usual: PlacedCard[] = [
		{ key: 'late', size: '2x1' },
		{ key: 'out', size: '1x1' },
		{ key: 'fines', size: '1x1' },
		{ key: 'year', size: '2x2' },
		{ key: 'next', size: '1x2' },
		{ key: 'wanted', size: '1x1' },
		{ key: 'shelf', size: '1x1' },
		{ key: 'states', size: '2x1' },
		{ key: 'lent', size: '2x1' }
	];
</script>

{#snippet longest()}
	<LeadCard
		about="Longest overdue"
		title={late[0].title}
		icon="library"
		action={{ label: 'Open the loan', href: to(late[0]) }}
	>
		<p>It was due on {f.date(late[0].due_on)} and is still with {late[0].borrower}.</p>
	</LeadCard>
{/snippet}
{#snippet outNow()}
	<FigureCard
		label="Out now"
		value={failed ? null : f.number(out.length)}
		failed={failure}
		note={late.length ? `${late.length} are overdue` : 'None is overdue'}
		tone={late.length ? 'destructive' : 'neutral'}
		href="/loans?year={YEAR}&status=out"
	/>
{/snippet}
{#snippet finesNow()}
	<FigureCard
		label="Fines in {YEAR}"
		value={fines ? f.money(fines) : null}
		failed={failure}
		missing="No fines this year"
	>
		<Sparkline label="Fines" kind="money" points={months} values={finesSoFar[0].values} />
	</FigureCard>
{/snippet}
{#snippet owns()}
	<FigureCard label="Works on the shelf" value={f.number(owned)}>
		<ShareBar
			value={owned}
			total={works.length}
			label="Works on the shelf"
			text="of {f.number(works.length)}"
		/>
	</FigureCard>
{/snippet}
{#snippet year()}
	<LineChart label="Fines over the year" kind="money" points={months} series={finesSoFar} />
{/snippet}
{#snippet lent()}
	<BarChart label="Lent by month" points={months} series={[{ label: 'Loans', values: lentIn }]} />
{/snippet}
{#snippet stand()}
	<StackedBar label="How the loans stand" parts={states} />
{/snippet}
{#snippet next()}
	<ShortList
		empty="Everything is back"
		allHref="/loans?year={YEAR}&status=out"
		rows={out.map((l) => ({
			key: l.id,
			title: l.title,
			subtitle: `${l.borrower}, due ${f.date(l.due_on)}`,
			badge: l.due_on < today ? { label: 'Overdue', tone: 'destructive' } : undefined,
			href: to(l)
		}))}
	/>
{/snippet}
{#snippet wish()}
	<ShortList
		empty="Nothing is on the wish list"
		rows={wanted.map((w) => ({
			key: w.key,
			title: w.title,
			subtitle: w.author,
			trailing: `from ${f.money(w.cheapestCents / 100)}`,
			href: '/catalog'
		}))}
	/>
{/snippet}
{#snippet all()}
	<ShortList
		allHref="/loans?year={YEAR}"
		rows={(loans ?? []).map((l) => ({
			key: l.id,
			title: l.title,
			badge: resolveStatus(loanStatusMap, l.status) ?? undefined,
			href: to(l)
		}))}
	/>
{/snippet}

{#snippet waitFigure()}<FigureCard label="Out now" value="000" note="None is overdue" />{/snippet}
{#snippet waitList()}<ShortList rows={sampleRows(6, { subtitle: true })} />{/snippet}
{#snippet waitChart()}
	<LineChart label="" points={months} series={[{ label: YEAR, values: months.map((_, i) => i) }]} />
{/snippet}

<Page>
	<PageHeader title={m.home_title()}>
		{#snippet actions()}
			{#if !arranging}
				<Actions
					secondary={[
						{
							label: kit.labels.arrangeCards(),
							icon: 'dashboard',
							onclick: () => (arranging = true)
						}
					]}
				/>
			{/if}
		{/snippet}
	</PageHeader>
	<Skeleton on={loans === null && !failed} class="min-h-0 flex-1 overflow-hidden">
		{#snippet sample()}
			<PageBody>
				<Dashboard
					cards={[
						{ key: 'a', title: 'Loans', sizes: ['1x1'], frameless: true, content: waitFigure },
						{ key: 'b', title: 'Fines', sizes: ['1x1'], frameless: true, content: waitFigure },
						{ key: 'c', title: 'Back next', sizes: ['2x2'], flush: true, content: waitList },
						{ key: 'd', title: 'Fines over the year', sizes: ['2x2'], content: waitChart }
					]}
				/>
			</PageBody>
		{/snippet}
		<PageBody>
			<Dashboard {cards} {usual} bind:arranging bind:arrangement={layout.value} />
		</PageBody>
	</Skeleton>
</Page>
