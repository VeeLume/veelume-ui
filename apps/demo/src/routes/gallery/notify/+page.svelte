<script lang="ts">
	/** Fires real notifications into the real store; the toasts are the app's own. */
	import {
		Button,
		Notify,
		activities,
		getKitContext,
		ingest,
		notify,
		offerUndo,
		setActivities,
		type Activity,
		type NotifLevel
	} from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { framed } from '$lib/gallery/framed';

	const kit = getKitContext();
	let centerOpen = $state(false);
	let counter = 0;

	const WORDS: Record<NotifLevel, [string, string]> = {
		info: ['The price list is new', 'Elm Timber sent it this morning.'],
		success: ['The order is sent', 'Elm Timber has it now.'],
		warning: ['Oak boards are running low', '60 m are left. This one stays until you close it.'],
		error: ['The printer does not answer', 'The delivery note was not printed.']
	};
	const fire = (level: NotifLevel) =>
		notify({ level, title: WORDS[level][0], body: WORDS[level][1] });

	// ── undo ──────────────────────────────────────────────────────────────────
	const ALL = ['Oak boards, 24 mm', 'Oak veneer', 'Pine battens'];
	let materials = $state(ALL);
	let deleted = $state(0);
	function remove(name: string) {
		const before = materials;
		materials = materials.filter((m) => m !== name);
		offerUndo({
			title: `${name} deleted`,
			undo: () => (materials = before.filter((m) => m === name || materials.includes(m))),
			done: () => deleted++
		});
	}

	// ── running work ──────────────────────────────────────────────────────────
	// Stands in for a backend that sends the whole list with every change.
	let live: Activity[] = [];
	const push = () => setActivities([...live]);
	function run() {
		const key = `run-${counter++}`;
		const set = (stage: string) => {
			live = live.map((a) => (a.key === key ? { ...a, phase: { type: 'running', stage } } : a));
			push();
		};
		live = [
			...live,
			{
				key,
				title: 'Price list',
				phase: { type: 'running', stage: 'Opening the file' },
				started: Date.now(),
				source: 'Prices'
			}
		];
		push();
		setTimeout(() => set('Reading the rows'), 2500);
		setTimeout(() => set('Comparing with last month'), 5000);
		setTimeout(() => {
			live = live.filter((a) => a.key !== key);
			push();
			ingest(
				{ key: `${key}-done`, level: 'success', title: 'The price list is read', source: 'Prices' },
				{ toast: false }
			);
		}, 7500);
	}
	function toggleWait() {
		const key = 'wait';
		live = live.some((a) => a.key === key)
			? live.filter((a) => a.key !== key)
			: [
					...live,
					{
						key,
						title: 'Backup',
						phase: { type: 'waiting', reason: 'Waiting for the disk' },
						started: Date.now(),
						source: 'System'
					}
				];
		push();
	}
</script>

<Page
	title="Notifications and undo"
	intro="A toast answers something that just happened. Good news goes by itself, a problem stays until it is closed, and nothing goes while you point at it. All of them are kept in the center, except an offer to undo."
>
	<Case title="Four levels">
		<div class="flex flex-wrap gap-2">
			<Button variant="secondary" onclick={() => fire('info')}>Something new</Button>
			<Button variant="secondary" onclick={() => fire('success')}>It worked</Button>
			<Button variant="secondary" onclick={() => fire('warning')}>Take care</Button>
			<Button variant="secondary" onclick={() => fire('error')}>It failed</Button>
		</div>
	</Case>

	<Case
		title="Undo"
		note="It is gone at once, and really deleted only when the toast is. Point at the toast to keep it."
	>
		<ul class="divide-y divide-border rounded-md border border-border">
			{#each materials as name (name)}
				<li class="flex items-center gap-3 px-(--pad) py-1 text-sm">
					<span class="min-w-0 flex-1 truncate">{name}</span>
					<Button variant="ghost" onclick={() => remove(name)}>Delete</Button>
				</li>
			{:else}
				<li class="px-(--pad) py-2 text-sm text-muted-foreground">No materials left</li>
			{/each}
		</ul>
		<p class="mt-2 text-xs text-muted-foreground">
			Really deleted: {kit.format.number(deleted)}
			{#if materials.length < ALL.length}
				<button class="ml-2 text-primary hover:underline" onclick={() => (materials = ALL)}
					>Bring all back</button
				>
			{/if}
		</p>
	</Case>

	<Case title="With something to do" note="An action leads somewhere, or does something.">
		<div class="flex flex-wrap gap-2">
			<Button
				variant="secondary"
				onclick={() =>
					notify({
						level: 'warning',
						title: 'A loan is overdue',
						body: 'Kindred was due three days ago.',
						source: 'Loans',
						action: { label: 'Open loans', href: '/loans' }
					})}>Leads to a page</Button
			>
			<Button
				variant="secondary"
				onclick={() =>
					notify({
						level: 'error',
						title: 'The backup did not run',
						body: 'The disk was full.',
						source: 'System',
						action: { label: 'Run it now', onclick: run }
					})}>Does something</Button
			>
		</div>
	</Case>

	<Case
		title="Bell and center"
		note="The count goes once the center has been opened. What came while the app was asleep is kept there without a toast."
	>
		<div class="flex flex-wrap items-center gap-2">
			<div class="relative inline-flex">
				<Notify.Bell onclick={() => (centerOpen = !centerOpen)} />
				<Notify.Center open={centerOpen} onclose={() => (centerOpen = false)} />
			</div>
			<Button
				variant="secondary"
				onclick={() =>
					ingest(
						{
							key: `late-${counter++}`,
							level: 'info',
							title: 'A delivery came while you were away',
							source: 'Stock',
							ts: Date.now() - 90_000
						},
						{ toast: false }
					)}>Something came meanwhile</Button
			>
		</div>
	</Case>

	<Case title="Work that is running" note="Stands on top in the center and leaves when it is over.">
		<div class="flex flex-wrap items-center gap-2">
			<Button variant="secondary" onclick={run}>Read a price list</Button>
			<Button variant="secondary" onclick={toggleWait}>Start or stop waiting</Button>
			<span class="text-xs text-muted-foreground"
				>{kit.format.number(activities.items.length)} running or waiting</span
			>
		</div>
	</Case>

	<Case title="The list on a page" note="What the center shows, for a phone." frame={false}>
		<div class="overflow-hidden rounded-lg border border-border bg-card"><Notify.List /></div>
	</Case>
</Page>

<!-- The phone frame is a page alone, without the app's own stack. -->
{#if framed}<Notify.Toasts />{/if}
