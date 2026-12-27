<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import {
		Actions,
		AllDone,
		Chips,
		Facts,
		Failed,
		NeedsPermission,
		NothingYet,
		Page,
		PageHeader,
		Placeholder,
		Settings,
		ShortList,
		Surface,
		Switch,
		Tag,
		getKitContext
	} from '@veelume/ui';
	import { staticBrowse } from '$lib/gallery/fixtures.svelte';
	import {
		orders,
		root,
		sections,
		settings,
		suppliers,
		viewsOf,
		type Supplier
	} from '$lib/gallery/workshop';

	const kit = getKitContext();
	const nothing = () => {};

	const path = $derived((page.params.path ?? '').split('/'));
	const at = $derived(path.slice(0, 2).join('/'));
	const name = $derived(
		sections.flatMap((s) => [s, ...(s.pages ?? [])]).find((i) => i.path === `${root}/${at}`)
			?.label ?? 'Not here'
	);

	const browse = staticBrowse();
	const descriptor = {
		sources: () => suppliers,
		derive: (all: Supplier[]) =>
			all.map((s) => ({ ...s, trailing: kit.format.money(s.year), subtitle: s.supplies })),
		searchIn: (s: Supplier) => [s.name, s.supplies]
	};
	const supplier = $derived(
		at === 'stock/suppliers' ? suppliers.find((s) => s.key === path[2]) : undefined
	);
	const view = $derived(path[3] ?? 'overview');

	let shown = $state('list');
	let year = $state('2026');
	const years = $derived({
		label: 'Year',
		choices: ['2026', '2025', '2024'].map((y) => ({
			key: y,
			label: y,
			current: y === year,
			onpick: () => (year = y)
		}))
	});
	/** Everybody taken off a supplier since the page was opened. */
	let gone = $state<string[]>([]);
	const contacts = $derived(
		(supplier?.contacts ?? []).filter((c) => !gone.includes(c)).map((c) => ({ key: c, label: c }))
	);
	const orderList = {
		sources: () => orders,
		derive: (all: typeof orders) =>
			all.map((o) => ({
				key: o.id,
				title: o.what,
				subtitle: o.id,
				trailing: kit.format.date(o.due),
				done: o.done
			})),
		groupBy: [
			{
				key: (o: { done: boolean }) => (o.done ? 'Done' : 'Open'),
				folded: (which: string) => which === 'Done'
			}
		]
	};

	const categories = [
		{
			id: 'general',
			label: 'General',
			description: 'Ordinary width',
			icon: 'settings' as const,
			path: `${settings.path}/general`
		},
		{
			id: 'rates',
			label: 'Hourly rates',
			description: 'A table, so it uses the whole width',
			icon: 'money' as const,
			path: `${settings.path}/rates`
		}
	];
	let reminders = $state(true);
</script>

{#snippet row(title: string, detail: string, end: string, under = '')}
	<div
		class="flex min-h-(--row-double) items-center gap-3 border-b border-border px-(--pad) text-sm"
	>
		<span class="min-w-0 flex-1">
			<span class="block truncate">{title}</span>
			<span class="block truncate text-xs text-muted-foreground">{detail}</span>
		</span>
		<span class="shrink-0 text-right tabular-nums">
			<span class="block">{end}</span>
			<span class="block text-xs text-muted-foreground">{under}</span>
		</span>
	</div>
{/snippet}

{#if at === 'stock/suppliers'}
	<Page>
		<PageHeader title="Suppliers">
			{#snippet actions()}
				<Actions primary={{ label: 'New supplier', icon: 'add', onclick: nothing }} />
			{/snippet}
		</PageHeader>
		<Surface.Root {descriptor} {browse} selected={supplier?.key ?? null} class="min-h-0 flex-1">
			<Surface.Split>
				{#snippet list()}<Surface.List />{/snippet}
				{#snippet detail()}
					<Surface.Pane>
						{#if supplier}
							<PageHeader
								title={supplier.name}
								onback={() => goto(`${root}/stock/suppliers`)}
								views={viewsOf(supplier)}
								{view}
							>
								{#snippet actions()}
									<Actions secondary={[{ label: 'Edit', icon: 'edit', onclick: nothing }]} />
								{/snippet}
							</PageHeader>
							<div class="min-h-0 flex-1 overflow-auto">
								{#if view === 'deliveries'}
									{#each supplier.deliveries as d (d.date)}
										{@render row(
											d.what,
											d.amount,
											kit.format.money(d.cost),
											kit.format.date(d.date)
										)}
									{/each}
								{:else if view === 'overview'}
									<dl class="grid grid-cols-[8rem_1fr] items-center gap-y-2 p-(--pad) text-sm">
										<dt class="text-muted-foreground">Supplies</dt>
										<dd>{supplier.supplies}</dd>
										<dt class="text-muted-foreground">Last delivery</dt>
										<dd>{kit.format.date(supplier.last)}</dd>
										<dt class="text-muted-foreground">Bought this year</dt>
										<dd class="tabular-nums">{kit.format.money(supplier.year)}</dd>
										<dt class="text-muted-foreground">Known for</dt>
										<dd class="flex flex-wrap gap-1.5">
											{#each supplier.known as word (word)}<Tag label={word} />{:else}
												<span class="text-muted-foreground">Nothing yet</span>
											{/each}
										</dd>
										<dt class="text-muted-foreground">Contacts</dt>
										<dd>
											<Chips
												label="Contacts"
												items={contacts}
												onremove={(name) => (gone = [...gone, name])}
												add={{
													label: 'Add a contact',
													options: gone
														.filter((c) => supplier.contacts.includes(c))
														.map((c) => ({ value: c, label: c })),
													onpick: (name) => (gone = gone.filter((c) => c !== name))
												}}
											/>
										</dd>
									</dl>
									<h2 class="px-(--pad) pt-2 pb-1 text-sm font-semibold">Last deliveries</h2>
									<ShortList
										class="border-t border-border"
										rows={supplier.deliveries.slice(0, 5).map((d) => ({
											key: d.date,
											title: d.what,
											subtitle: kit.format.date(d.date),
											trailing: kit.format.money(d.cost)
										}))}
										total={supplier.deliveries.length}
										allHref="{supplier.href}/deliveries"
									/>
								{:else}
									<Placeholder>This is the view called {view}.</Placeholder>
								{/if}
							</div>
						{:else}
							<Placeholder>Pick a supplier.</Placeholder>
						{/if}
					</Surface.Pane>
				{/snippet}
			</Surface.Split>
		</Surface.Root>
	</Page>
{:else if path[0] === 'stock' && path[1] === 'materials' && path[2]}
	<Page>
		<PageHeader
			title="Oak boards, 24 mm"
			onback={() => goto(`${root}/stock/materials`)}
			backAlways
			views={[{ value: 'overview', label: 'Overview', icon: 'info' }]}
		>
			{#snippet actions()}
				<Actions
					primary={{ label: 'Order more', icon: 'add', onclick: nothing }}
					overflow={[
						{
							label: 'Delete',
							icon: 'delete',
							destructive: true,
							guard: { ask: 'Delete Oak boards, 24 mm?', because: 'Its 9 deliveries go with it.' },
							onclick: nothing
						}
					]}
				/>
			{/snippet}
		</PageHeader>
		<Placeholder>One view is no choice, so there are no tabs.</Placeholder>
	</Page>
{:else if at === 'stock/materials'}
	<Page>
		<PageHeader title="Materials" />
		<a href="{root}/stock/materials/oak" class="block hover:bg-muted">
			{@render row('Oak boards, 24 mm', 'Elm Timber', kit.format.money(21.5), '60 m')}
		</a>
	</Page>
{:else if at === 'orders'}
	<Page>
		<PageHeader
			title="Orders"
			scope={years}
			views={[
				{ value: 'list', label: 'List' },
				{ value: 'figures', label: 'Figures' }
			]}
			view={shown}
			onview={(v) => (shown = v)}
		>
			{#snippet actions()}
				<Actions primary={{ label: 'New order', icon: 'add', onclick: nothing }} />
			{/snippet}
		</PageHeader>
		{#if shown === 'list'}
			<Surface.Root descriptor={orderList} {browse} class="min-h-0 flex-1">
				<Surface.List />
			</Surface.Root>
		{:else}
			<div class="p-(--pad)">
				<Facts
					facts={[
						{ label: 'Open', value: kit.format.number(orders.filter((o) => !o.done).length) },
						{ label: 'Done', value: kit.format.number(orders.filter((o) => o.done).length) }
					]}
				/>
			</div>
		{/if}
	</Page>
{:else if at === 'stock/stocktake'}
	<Page>
		<PageHeader title={name} />
		<AllDone title="Everything is counted" note="The next stocktake is in June." />
	</Page>
{:else if at === 'stock/prices'}
	<Page>
		<PageHeader title={name} />
		<Failed
			title="The price lists could not be loaded"
			error={{ kind: 'offline', message: 'GET /api/prices: connect ETIMEDOUT' }}
			onretry={nothing}
		/>
	</Page>
{:else if at === 'customers'}
	<Page>
		<PageHeader title={name} />
		<NothingYet
			title="No customers yet"
			note="The first one comes with the first order, or you add them here."
			icon="company"
			action={{ label: 'New customer', icon: 'add', onclick: nothing }}
		/>
	</Page>
{:else if at === 'reports'}
	<Page>
		<PageHeader title={name} />
		<NeedsPermission
			title="The reports need access to the accounts"
			note="Whoever manages the workshop can give it to you under Settings, People."
		/>
	</Page>
{:else if path[0] === 'settings'}
	<Settings.Root {categories} root={settings.path}>
		{#if path[1] === 'general'}
			<Settings.Page title="General">
				<Settings.Section title="Orders">
					<Settings.Row label="Remind me" hint="A day before an order is due">
						<Switch checked={reminders} onchange={(v) => (reminders = v)} label="Remind me" />
					</Settings.Row>
				</Settings.Section>
			</Settings.Page>
		{:else if path[1] === 'rates'}
			<Settings.Page title="Hourly rates" wide>
				<div class="overflow-hidden rounded-md border border-border bg-card">
					{#each ['Planing', 'Sawing', 'Assembly', 'Finishing'] as work, i (work)}
						{@render row(work, 'Per hour', kit.format.money(42 + i * 6))}
					{/each}
				</div>
			</Settings.Page>
		{:else}
			<Settings.Placeholder />
		{/if}
	</Settings.Root>
{:else}
	<Page>
		<PageHeader title={name} />
		<Placeholder>Nothing here, it only stands in the navigation.</Placeholder>
	</Page>
{/if}
