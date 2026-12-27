<script lang="ts">
	/** One supplier: how to reach them, what they sell, how they deliver. */
	import {
		Actions,
		Chips,
		Dialog,
		Distribution,
		EditableRows,
		Facts,
		Field,
		Figure,
		FileDrop,
		Figures,
		LeaveGuard,
		NothingYet,
		Notice,
		PageHeader,
		Progress,
		RecordForm,
		Section,
		Select,
		ShortList,
		Surface,
		TextInput,
		bucketsOf,
		createRecordForm,
		getKitContext,
		notify,
		recordFormActions,
		type Action,
		type Fact
	} from '@veelume/ui';
	import { PEOPLE, dayFromNow } from './orders';
	import PersonSheet from './PersonSheet.svelte';
	import { LEVELS, levelOf, type Material } from './stock';
	import { stockHref } from './stock.svelte';
	import { paperChecks, paperFields, supplierChecks, supplierFields } from './supplierFields';
	import {
		GOODS,
		boughtThisYear,
		closesSoon,
		isClosed,
		isLate,
		onTime,
		usualDays,
		type Paper,
		type Person,
		type Supplier
	} from './suppliers';
	import {
		LARGEST,
		PAPER_KINDS,
		addPaper,
		callHref,
		comingFrom,
		materialsOf,
		say,
		sendingTo,
		suppliers
	} from './suppliers.svelte';
	import { amountOf } from './units';

	let {
		supplier: s,
		view,
		href,
		onback,
		next,
		further
	}: {
		supplier: Supplier;
		view: string;
		href: (view: string) => string;
		onback: () => void;
		next?: Action;
		further: Action[];
	} = $props();

	const kit = getKitContext();
	const f = $derived(kit.format);
	const save = (patch: Partial<Supplier>) => suppliers.save(s.id, patch);
	const days = (n: number) => amountOf(f, n, 'days');

	// ── changing it ──────────────────────────────────────────────────────────
	const form = createRecordForm<Supplier>({
		record: () => s,
		checks: supplierChecks,
		save: (patch) => save(patch)
	});
	const saving = recordFormActions(form, kit);
	let guard = $state<LeaveGuard>();
	let editing = $state(false);
	$effect(() => {
		if (view !== 'overview') editing = false;
	});
	async function store() {
		if (!(await form.submit())) return;
		editing = false;
		notify({ level: 'success', title: `${s.name} saved`, source: 'Suppliers' });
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
	const address = $derived(
		[s.street, [s.postcode, s.town].filter(Boolean).join(' '), s.town && s.country]
			.filter(Boolean)
			.join(', ')
	);
	const facts: Fact[] = $derived([
		{ label: 'Phone', value: s.phone, href: s.phone ? callHref(s.phone) : undefined },
		{ label: 'Email', value: s.email, href: s.email ? `mailto:${s.email}` : undefined },
		{ label: 'Website', value: s.web, href: s.web ? `https://${s.web}` : undefined },
		{ label: 'Address', value: address },
		{ label: 'Our number', value: s.number },
		{ label: 'Pay within', value: s.pay_within === null ? null : days(s.pay_within) },
		{
			label: 'Smallest order',
			value: s.least_cents === null ? null : f.money(s.least_cents / 100)
		}
	]);

	const share = $derived(onTime(s.deliveries));
	const usual = $derived(usualDays(s.deliveries));
	const late = $derived(s.deliveries.filter(isLate).length);

	const sold = $derived(materialsOf(s));
	const kinds = $derived([...new Set(sold.map((m) => m.kind))]);
	const rowOf = (m: Material) => {
		const offer = m.offers.find((o) => o.supplier === s.name)!;
		return {
			key: m.id,
			title: m.name,
			subtitle: m.supplier === s.name ? 'Usually from them' : `Usually from ${m.supplier}`,
			badge: levelOf(m) === 'enough' ? undefined : LEVELS[levelOf(m)],
			trailing: f.money(offer.price_cents / 100),
			href: stockHref(m.id, 'offers', '')
		};
	};

	const coming = $derived(
		comingFrom(s).map((m) => ({
			key: m.id,
			title: m.name,
			subtitle: `Expected on ${f.date(m.coming!.due, 'full')}`,
			badge:
				m.coming!.due < dayFromNow(0) ? { label: 'Late', tone: 'warning' as const } : undefined,
			trailing: amountOf(f, m.coming!.amount, m.unit),
			href: stockHref(m.id, 'overview', '')
		}))
	);
	const arrived = $derived(
		s.deliveries.map((d) => ({
			key: d.id,
			title: d.what,
			subtitle: f.date(d.arrived, 'full'),
			badge: isLate(d)
				? { label: `${days(d.took - d.promised)} late`, tone: 'warning' as const }
				: undefined,
			trailing: f.money(d.cost_cents / 100, 'EUR', 0)
		}))
	);

	const size = (p: Paper) => f.bytes(p.bytes);
	const papers = paperFields(size);
	const underWay = $derived(sendingTo(s.id));

	const replace = <T extends { id: string }>(all: T[], one: T, patch: Partial<T>) =>
		all.map((x) => (x.id === one.id ? { ...x, ...patch } : x));

	// ── what was said ────────────────────────────────────────────────────────
	let writing = $state(false);
	let text = $state('');
	let who = $state(PEOPLE[0]);
	let busy = $state(false);
	async function write() {
		busy = true;
		await say(s, text.trim(), who);
		busy = false;
		writing = false;
		text = '';
	}
	/** Whose sheet is open. */
	let person = $state.raw<Person | null>(null);
	const addPerson: Action = {
		label: 'Add somebody',
		icon: 'add',
		onclick: () => (person = { id: '', name: '', job: '', phone: '', email: '' })
	};
	const addNote: Action = { label: 'Write a note', icon: 'add', onclick: () => (writing = true) };
	let drop = $state<FileDrop>();
	const pickPaper: Action = { label: 'Add a file', icon: 'upload', onclick: () => drop?.pick() };
</script>

<LeaveGuard bind:this={guard} {form} />

<PageHeader
	title={s.name}
	{onback}
	{view}
	views={[
		{ value: 'overview', label: 'Overview', icon: 'info', href: href('overview') },
		{
			value: 'people',
			label: 'People',
			icon: 'people',
			count: s.people.length,
			href: href('people')
		},
		{
			value: 'materials',
			label: 'Materials',
			icon: 'stock',
			count: sold.length,
			href: href('materials')
		},
		{ value: 'deliveries', label: 'Deliveries', icon: 'delivery', href: href('deliveries') },
		{
			value: 'papers',
			label: 'Documents',
			icon: 'document',
			count: s.papers.length,
			href: href('papers')
		},
		{ value: 'notes', label: 'Notes', icon: 'message', count: s.said.length, href: href('notes') }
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
		<Section><RecordForm {form} fields={supplierFields} placement="host" /></Section>
	{:else if view === 'people'}
		{#if s.people.length}
			<Section flush title="Whom to ask for" action={addPerson}>
				{#each s.people as p (p.id)}
					<Section
						title={p.name}
						note={p.job || undefined}
						action={{ label: 'Edit', onclick: () => (person = p) }}
					>
						<Facts
							facts={[
								{ label: 'Phone', value: p.phone, href: p.phone ? callHref(p.phone) : undefined },
								{ label: 'Email', value: p.email, href: p.email ? `mailto:${p.email}` : undefined }
							]}
						/>
					</Section>
				{/each}
			</Section>
		{:else}
			<NothingYet
				title="Nobody yet"
				note="Whom to ask for when you ring them."
				icon="people"
				action={addPerson}
			/>
		{/if}
	{:else if view === 'materials'}
		{#each kinds as kind (kind)}
			<Section flush title={kind}>
				<ShortList rows={sold.filter((m) => m.kind === kind).map(rowOf)} />
			</Section>
		{:else}
			<NothingYet
				title="Nothing on the shelves comes from them"
				note="A material says who sells it."
			/>
		{/each}
	{:else if view === 'deliveries'}
		{#if coming.length}
			<Section flush title="On the way"><ShortList rows={coming} /></Section>
		{/if}
		{#if s.deliveries.length}
			<Section title="How long they take" note="The mark is the last delivery.">
				<Distribution
					label="Days until a delivery was here"
					unit="days"
					buckets={bucketsOf(
						s.deliveries.map((d) => d.took),
						12
					)}
					value={s.deliveries[0].took}
				/>
			</Section>
			<Section flush title="What came"><ShortList rows={arrived} limit={8} /></Section>
		{:else}
			<NothingYet title="Nothing has come from them yet" icon="delivery" />
		{/if}
	{:else if view === 'papers'}
		<FileDrop
			bind:this={drop}
			box={!s.papers.length}
			accept={PAPER_KINDS}
			most={LARGEST}
			onfiles={(files) => files.forEach((x) => void addPaper(s.id, x))}
		>
			{#if underWay.length}
				<Section title="New files">
					{#each underWay as x (x.id)}<Progress label={x.name} value={x.done} />{/each}
				</Section>
			{/if}
			{#if s.papers.length}
				<Section flush title="Documents" action={pickPaper}>
					<EditableRows
						label="Documents"
						rows={s.papers}
						key={(p) => p.id}
						fields={papers}
						checks={paperChecks}
						line={(p) => ({
							subtitle: p.until ? `${p.kind}, valid until ${f.date(p.until, 'full')}` : p.kind,
							trailing: size(p)
						})}
						save={(p, patch) => save({ papers: replace<Paper>(s.papers, p, patch) })}
						remove={(p) => save({ papers: s.papers.filter((x) => x.id !== p.id) })}
					/>
				</Section>
			{:else if !underWay.length}
				<NothingYet
					title="No documents yet"
					note="Price lists, contracts, certificates."
					icon="document"
				/>
			{/if}
		</FileDrop>
	{:else if view === 'notes'}
		{#if s.said.length}
			<Section flush title="What was agreed" action={addNote}>
				{#each s.said as n (n.id)}
					<Section title={n.who} note={f.date(n.at, 'full')}><p>{n.text}</p></Section>
				{/each}
			</Section>
		{:else}
			<NothingYet
				title="No notes yet"
				note="What was agreed on the phone."
				icon="message"
				action={addNote}
			/>
		{/if}
	{:else}
		{#if s.paused || isClosed(s) || closesSoon(s)}
			<Section>
				{#if s.paused}
					<Notice title="Nothing is ordered from them at the moment" />
				{:else if isClosed(s)}
					<Notice tone="warning" title="Closed for the holidays">
						{s.closed_until
							? `They are back after ${f.date(s.closed_until, 'full')}.`
							: 'Nobody knows until when.'}
					</Notice>
				{:else}
					<Notice title="They close on {f.date(s.closed_from!, 'full')}">
						Order before that, or wait
						{s.closed_until
							? `until after ${f.date(s.closed_until, 'full')}`
							: 'until they are back'}.
					</Notice>
				{/if}
			</Section>
		{/if}
		{#if s.deliveries.length}
			<Section>
				<Figures>
					<Figure
						label="On time"
						value={share === null ? null : f.percent(share)}
						note="{f.number(late)} of {f.number(s.deliveries.length)} were late"
						tone={share !== null && share < 0.8 ? 'warning' : 'neutral'}
						href={href('deliveries')}
					/>
					<Figure label="Usually here in" value={usual === null ? null : days(usual)} />
					<Figure label="Bought this year" value={f.money(boughtThisYear(s) / 100, 'EUR', 0)} />
				</Figures>
			</Section>
		{/if}
		<Section
			title="Details"
			action={{ label: 'Edit', icon: 'edit', onclick: () => (editing = true) }}
		>
			<Facts {facts} />
		</Section>
		<Section title="They sell">
			<Chips
				label="They sell"
				items={s.sells.map((g) => ({ key: g, label: g }))}
				onremove={(g) => void save({ sells: s.sells.filter((x) => x !== g) })}
				add={{
					label: 'Add a kind',
					options: GOODS.filter((g) => !s.sells.includes(g)).map((g) => ({ value: g, label: g })),
					onpick: (g) => void save({ sells: [...s.sells, g] })
				}}
			/>
		</Section>
		{#if s.note}<Section title="Good to know"><p>{s.note}</p></Section>{/if}
	{/if}
</Surface.PaneBody>

{#if person}
	<PersonSheet supplier={s} {person} onclose={() => (person = null)} />
{/if}

<Dialog
	open={writing}
	onclose={() => (writing = false)}
	title="Note about {s.name}"
	action={{ label: 'Store the note', onclick: write, disabled: !text.trim(), busy }}
>
	<Field label="What was said?">
		<TextInput multiline value={text} oninput={(v) => (text = v)} />
	</Field>
	<Field label="Who wrote it down?">
		<Select
			value={who}
			onchange={(v) => (who = v)}
			options={PEOPLE.map((p) => ({ value: p, label: p }))}
		/>
	</Field>
</Dialog>
