<script lang="ts">
	/** Failures, at the level of what failed: page, card, figure, row. */
	import {
		Card,
		Failed,
		FailedPart,
		Figure,
		Figures,
		ShortList,
		Surface,
		getKitContext,
		type Row
	} from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { descriptor, staticBrowse } from '$lib/gallery/fixtures.svelte';

	const kit = getKitContext();
	const f = $derived(kit.format);

	const none = { ...descriptor, sources: () => [] };
	const offline = {
		kind: 'offline' as const,
		message: 'GET /api/orders: connect ETIMEDOUT after 10000 ms'
	};

	let trying = $state(false);
	function retry() {
		trying = true;
		setTimeout(() => (trying = false), 1500);
	}

	const banks = $derived<Row[]>([
		{
			key: 'a',
			title: 'Current account',
			subtitle: 'Read a minute ago',
			trailing: f.money(8420.5)
		},
		{
			key: 'b',
			title: 'Savings account',
			failed: { cause: 'The bank did not answer', onretry: retry }
		},
		{
			key: 'c',
			title: 'An account with a name far longer than there is room for in this card',
			failed: {
				cause: 'The bank wants you to sign in again before it hands out anything else',
				onretry: retry
			}
		},
		{ key: 'd', title: 'Cash box', subtitle: 'Counted yesterday', trailing: f.money(312) }
	]);
	const mixed = {
		sources: () => banks,
		derive: (all: Row[]) => all,
		searchIn: (b: Row) => [b.title]
	};
</script>

<Page
	title="Failures"
	intro="A failure is shown where it happened and replaces only what it is about. The title keeps saying what the thing is, the cause stands below it, and what the machine said is one click away."
>
	<Case title="A whole page or pane" note="Open the details, and try again.">
		<Failed title="The orders could not be loaded" error={offline} onretry={retry} busy={trying} />
	</Case>

	<Case
		title="Other causes"
		note="The kit words the kinds it knows. A cause it does not know is left out and not guessed."
	>
		<div class="grid gap-y-4 md:grid-cols-3">
			<Failed title="The prices could not be loaded" error={{ kind: 'auth-expired' }} />
			<Failed
				title="The parts could not be loaded"
				error={{ kind: 'blocked-by-policy', reason: 'Online use is switched off in the settings' }}
			/>
			<Failed
				error={{ kind: 'unknown', cause: null, message: 'TypeError: x is undefined' }}
				onretry={retry}
			/>
		</div>
	</Case>

	<Case
		title="One card, one figure"
		note="The rest of the page stays as it is. A figure that could not be read again keeps its last value and says so."
		frame={false}
	>
		<div class="grid gap-4 md:grid-cols-2">
			<Card title="December" wide>
				<Figures>
					<Figure label="Open orders" value={f.number(17)} note="2 are late" />
					<Figure
						label="Revenue"
						value={null}
						failed={{ cause: 'The accounts did not answer', onretry: retry }}
					/>
					<Figure
						label="Hours booked"
						value={f.number(312)}
						failed={{ cause: 'Not refreshed, 3 hours old', onretry: retry }}
					/>
				</Figures>
			</Card>
			<Card title="Due next">
				<FailedPart cause="The orders could not be loaded" onretry={retry} />
			</Card>
			<Card title="Running low"><FailedPart /></Card>
		</div>
	</Case>

	<Case
		title="One row among others"
		note="It keeps its place and its name. The same in a card's short list and in a large list."
		frame={false}
	>
		<div class="grid gap-4 md:grid-cols-2">
			<Card title="Accounts" flush><ShortList rows={banks} /></Card>
			<div class="flex h-80 min-w-0">
				<Surface.Root descriptor={mixed} browse={staticBrowse()} class="min-h-0 flex-1">
					<Surface.List />
				</Surface.Root>
			</div>
		</div>
	</Case>

	<Case
		title="A list that failed"
		note="Left with nothing to show, right with rows that were already there. Those stay usable."
		frame={false}
	>
		<div class="grid gap-4 md:grid-cols-2">
			<div class="flex h-96 min-w-0">
				<Surface.Root descriptor={none} browse={staticBrowse()} class="min-h-0 flex-1">
					<Surface.List status="error" error={offline} onrefresh={retry} fetching={trying} />
				</Surface.Root>
			</div>
			<div class="flex h-96 min-w-0">
				<Surface.Root {descriptor} browse={staticBrowse()} class="min-h-0 flex-1">
					<Surface.List
						status="error"
						error={offline}
						onrefresh={retry}
						fetching={trying}
						updatedAt={Date.now() - 3 * 60 * 60_000}
					/>
				</Surface.Root>
			</div>
		</div>
	</Case>
</Page>
