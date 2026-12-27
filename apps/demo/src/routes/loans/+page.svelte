<script lang="ts">
	/**
	 * Archetype B — list + detail + form over one entity.
	 *
	 * The scoped counterpart to /catalog: loans are partitioned by year, so both
	 * halves of the scope design are exercised by real surfaces rather than by
	 * argument.
	 *
	 * Also where the formatting locale becomes visible: due dates and fines
	 * render through the kit context, which the demo pins to de-DE against an
	 * English UI. `1.234,56 €` and `25.06.2025` in an English interface is a
	 * state that can only exist because the two locales are independent.
	 */
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import {
		Actions,
		Notice,
		NothingYet,
		Page,
		PageHeader,
		Placeholder,
		StatusBadge,
		Surface,
		createBrowseState,
		getKitContext,
		ingest,
		notify,
		resolveStatus,
		type Action,
		type Row
	} from '@veelume/ui';
	import { loanStatusMap } from '$lib/loanStatus';
	import {
		loans,
		setLoanYear,
		loanYear,
		createLoan,
		returnLoan,
		dropDraft,
		leaving,
		markLost,
		archiveLoan
	} from '$lib/loans.svelte';
	import { keys } from '$lib/keys';
	import type { Loan, LoanStatus } from '$lib/fixtures/loans';

	const kit = getKitContext();

	type LoanRow = Row & { loan: Loan; overdue: boolean };

	const YEARS = ['2026', '2025', '2024'];

	// URL drives scope, so a shared link opens the same year.
	$effect(() => {
		setLoanYear(page.url.searchParams.get('year') ?? '2026');
	});

	const browse = createBrowseState({
		q: { kind: 'text' },
		status: { kind: 'many' },
		flag: { kind: 'many' },
		sort: { kind: 'one', default: 'due', narrows: false }
	});

	const today = new Date().toISOString().slice(0, 10);

	const descriptor = {
		sources: () => loans.all,
		// 1:1 — a CRUD surface's degenerate derive. Same signature the catalog
		// uses to collapse N records into one row.
		derive: (records: Loan[]): LoanRow[] =>
			records
				.filter((l) => !leaving.has(l.id))
				.map((l) => ({
					key: l.id,
					title: l.title,
					subtitle: `${l.borrower} until ${kit.format.date(l.due_on, { dateStyle: 'medium' })}`,
					trailing: l.fine_cents
						? kit.format.number(l.fine_cents / 100, { style: 'currency', currency: 'EUR' })
						: undefined,
					badge: resolveStatus(loanStatusMap, l.status) ?? undefined,
					href: `/loans?${new URLSearchParams({ ...Object.fromEntries(page.url.searchParams), id: l.id })}`,
					loan: l,
					// Derived, not stored — so filtering on it requires derive-then-filter
					// exactly as the catalog's `owned` does.
					overdue: l.status === 'out' && l.due_on < today
				})),
		searchIn: (r: LoanRow) => [r.title, r.loan.borrower, r.loan.note],
		facets: [
			{
				id: 'status',
				label: 'Status',
				mode: 'many' as const,
				options: (['draft', 'out', 'returned', 'lost', 'archived'] as LoanStatus[]).map((s) => ({
					value: s,
					label: loanStatusMap[s]?.label() ?? s,
					test: (r: LoanRow) => r.loan.status === s
				}))
			},
			{
				id: 'flag',
				label: 'Flags',
				mode: 'many' as const,
				options: [
					{ value: 'overdue', label: 'Overdue', test: (r: LoanRow) => r.overdue },
					{ value: 'fined', label: 'Has fine', test: (r: LoanRow) => r.loan.fine_cents > 0 },
					{
						value: 'replaced',
						label: 'Replaced',
						test: (r: LoanRow) => r.loan.replaced_by !== null
					}
				]
			}
		],
		sorts: [
			{
				value: 'due',
				label: 'Due date',
				compare: (a: LoanRow, b: LoanRow) => a.loan.due_on.localeCompare(b.loan.due_on)
			},
			{
				value: 'borrower',
				label: 'Borrower',
				compare: (a: LoanRow, b: LoanRow) => a.loan.borrower.localeCompare(b.loan.borrower)
			},
			{
				value: 'fine',
				label: 'Fine',
				compare: (a: LoanRow, b: LoanRow) => b.loan.fine_cents - a.loan.fine_cents
			}
		]
	};

	const selectedId = $derived(page.url.searchParams.get('id'));
	const selected = $derived(selectedId ? loans.byKey(selectedId) : undefined);

	let noteDraft = $state<string | null>(null);
	let message = $state<{ text: string; failed?: boolean } | null>(null);

	const note = $derived(noteDraft ?? selected?.note ?? '');

	function withParams(patch: Record<string, string | null>) {
		const p = new URLSearchParams(page.url.searchParams);
		for (const [k, v] of Object.entries(patch)) v === null ? p.delete(k) : p.set(k, v);
		return `/loans?${p}`;
	}

	const years = $derived({
		label: 'Year',
		choices: YEARS.map((y) => ({
			key: y,
			label: y,
			current: y === loanYear(),
			href: withParams({ year: y, id: null })
		}))
	});

	/** Beside the record when it is open, else as a toast. */
	function said(loan: Loan, text: string) {
		if (loan.id === selectedId) message = { text };
		else notify({ level: 'success', title: `${loan.title}: ${text}`, source: 'Loans' });
	}
	async function act(loan: Loan, text: string, fn: () => Promise<unknown>) {
		message = null;
		try {
			await fn();
			said(loan, text);
		} catch (e) {
			const why = (e as { message?: string }).message;
			const open = loan.id === selectedId;
			if (open) message = { text: why ?? 'Nobody knows why.', failed: true };
			// Said where it happened. The center keeps it for later, and only shows a
			// toast when nothing else has said it.
			ingest(
				{
					key: `loan-failed-${Date.now()}`,
					level: 'error',
					title: `${loan.title} was not changed`,
					body: why,
					source: 'Loans'
				},
				{ toast: !open }
			);
		}
	}

	/**
	 * The four closers, for the menu of a record and of a row alike. They are made for
	 * the loan they are given, not for the one that is open: an undo runs later, when
	 * another may be. Each one that destroys says what guards it.
	 */
	const closers = (loan: Loan): Action[] => [
		{
			label: 'Return',
			icon: 'undo',
			shortcut: keys.returned,
			onclick: () => act(loan, 'Returned.', () => returnLoan(loan.id))
		},
		{
			label: 'Archive',
			icon: 'archive',
			onclick: () => act(loan, 'Archived.', () => archiveLoan(loan.id))
		},
		{
			label: 'Mark lost',
			icon: 'warning',
			destructive: true,
			guard: {
				ask: `Mark ${loan.title} as lost?`,
				because: `The loan closes, and ${loan.borrower} gets a new one with the fine for replacing it.`
			},
			// What fails here is said in the question, which stays open.
			onclick: async () => {
				const replacement = await markLost(loan.id);
				said(loan, `Marked lost. Its replacement is ${replacement}.`);
			}
		},
		{
			label: 'Delete draft',
			icon: 'delete',
			shortcut: keys.deleteDraft,
			destructive: true,
			disabled: loan.status !== 'draft',
			guard: {
				undone: `Draft for ${loan.title} deleted`,
				undo: () => leaving.delete(loan.id),
				done: () => void dropDraft(loan)
			},
			onclick: () => {
				leaving.add(loan.id);
				if (loan.id === selectedId) void goto(withParams({ id: null }));
			}
		}
	];

	/** Create, then open it — a new record you cannot see is not a create. */
	async function newLoan() {
		message = null;
		try {
			const id = await createLoan();
			await goto(withParams({ id }));
		} catch (e) {
			message = { text: (e as { message?: string }).message ?? 'Nobody knows why.', failed: true };
		}
	}

	async function saveNote() {
		if (!selected || !selectedId) return;
		await act(selected, 'Saved.', () => loans.save(selectedId, { note }));
		noteDraft = null;
	}
</script>

<!--
	The year is what the whole page is about, both panes included, so it stands
	beside the page's title. Search, filters and "New loan" act on the list and
	live in it.
-->
<Page>
	<PageHeader
		title="Loans"
		scope={years}
		age={{
			at: loans.updatedAt,
			limit: 60 * 60_000,
			onrefresh: () => loans.refresh(),
			busy: loans.status === 'refreshing'
		}}
	/>
	<Surface.Root {descriptor} {browse} selected={selectedId} class="min-h-0 flex-1 gap-0">
		<Surface.Split>
			{#snippet list()}
				<!-- Tier ① for the LIST: the one thing you came to the list to start.
				     It is not a surface action — it creates a row — so it rides here
				     rather than in the toolbar above. -->
				<Surface.List
					status={loans.status}
					error={loans.error}
					fetching={loans.status === 'loading' || loans.status === 'refreshing'}
					hasMore={loans.hasMore}
					onloadmore={() => loans.loadMore()}
					onrefresh={() => loans.refresh()}
					menu={(r: LoanRow) => closers(r.loan)}
					action={{ label: 'New loan', icon: 'add', shortcut: keys.newLoan, onclick: newLoan }}
				>
					{#snippet empty()}
						<NothingYet title="Nothing lent in {loanYear()}" icon="library" />
					{/snippet}
				</Surface.List>
			{/snippet}

			{#snippet detail()}
				<Surface.Pane>
					{#if selected}
						<!-- The same bar and controls as the toolbar above the list,
						     so nothing shifts when you move between them. -->
						<PageHeader title={selected.title} onback={() => goto(withParams({ id: null }))}>
							{#snippet actions()}
								<Actions
									primary={{ label: kit.labels.save(), onclick: saveNote }}
									overflow={closers(selected)}
								/>
							{/snippet}
						</PageHeader>

						<div class="min-h-0 flex-1 overflow-auto p-4">
							<dl class="grid grid-cols-[8rem_1fr] gap-y-1 text-sm">
								<dt class="text-muted-foreground">Borrower</dt>
								<dd>{selected.borrower}</dd>
								<dt class="text-muted-foreground">Lent</dt>
								<dd>{kit.format.date(selected.lent_on, { dateStyle: 'long' })}</dd>
								<dt class="text-muted-foreground">Due</dt>
								<dd>{kit.format.date(selected.due_on, { dateStyle: 'long' })}</dd>
								<dt class="text-muted-foreground">Fine</dt>
								<dd class="tabular-nums">
									{kit.format.number(selected.fine_cents / 100, {
										style: 'currency',
										currency: 'EUR'
									})}
								</dd>
								<dt class="text-muted-foreground">Status</dt>
								<dd><StatusBadge status={selected.status} map={loanStatusMap} /></dd>
								{#if selected.replaced_by}
									<dt class="text-muted-foreground">Replaced by</dt>
									<dd>
										<a class="underline" href={withParams({ id: selected.replaced_by })}
											>{selected.replaced_by}</a
										>
									</dd>
								{/if}
							</dl>

							<label class="mt-4 block text-xs text-muted-foreground" for="note">Note</label>
							<input
								id="note"
								class="mt-1 h-(--control) w-full rounded-md border border-input bg-field px-3 text-sm"
								value={note}
								oninput={(e) => (noteDraft = e.currentTarget.value)}
							/>

							{#if message}
								<Notice
									class="mt-3"
									tone={message.failed ? 'destructive' : 'success'}
									title={message.failed ? 'That did not work' : undefined}>{message.text}</Notice
								>
							{/if}
						</div>
					{:else}
						<Placeholder>Pick a loan.</Placeholder>
					{/if}
				</Surface.Pane>
			{/snippet}
		</Surface.Split>
	</Surface.Root>
</Page>
