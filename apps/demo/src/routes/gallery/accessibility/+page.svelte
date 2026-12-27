<script lang="ts">
	import {
		Button,
		notify,
		offerUndo,
		Segmented,
		Settings,
		ShareBar,
		StatusBadge,
		TextInput,
		type StatusMap
	} from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { appearance } from '$lib/stores/appearance.svelte';

	const looks = [
		{ name: 'As chosen above' },
		{ name: 'More contrast', contrast: 'more' },
		{ name: 'Blue and orange', status: 'blue-orange' },
		{ name: 'Both', contrast: 'more', status: 'blue-orange' }
	];
	const map = {
		ready: { label: () => 'Ready', tone: 'success' },
		waiting: { label: () => 'Waiting', tone: 'warning' },
		late: { label: () => 'Late', tone: 'destructive' },
		fresh: { label: () => 'New', tone: 'info' }
	} satisfies StatusMap;
	const statuses = Object.entries(map);
	let view = $state('list');
	let count = 0;
	const move = () => {
		const n = ++count;
		offerUndo({
			title: `Order ${1080 + n} put away`,
			undo: () => notify({ level: 'info', title: `Order ${1080 + n} is back` })
		});
	};
</script>

<Page
	title="Accessibility"
	intro="One section for the settings of every app. It takes nothing: the choices belong to the kit, stay on this device and work at once. What the system already offers, such as less motion, is followed without it."
>
	<Case title="The section">
		<Settings.Accessibility />
	</Case>

	<Case
		title="What the colours do"
		note="More contrast darkens or lightens every text to at least 7:1 and gives outlines to what is otherwise only a ground. Blue and orange stay apart for every kind of colour blindness."
		frame={false}
	>
		<div class="grid gap-3 md:grid-cols-2">
			{#each looks as l (l.name)}
				<div
					class="{appearance.isDark
						? 'dark'
						: 'light'} grid content-start gap-3 rounded-lg border border-border bg-card p-3 text-sm text-foreground"
					data-contrast={l.contrast}
					data-status={l.status}
				>
					<div>
						<p class="font-semibold">{l.name}</p>
						<p class="text-xs text-muted-foreground">Quiet text under a title</p>
					</div>
					<div class="flex flex-wrap gap-2">
						{#each statuses as [status] (status)}<StatusBadge {status} {map} />{/each}
					</div>
					<div class="grid gap-1.5">
						{#each statuses as [status, { label, tone }], i (status)}
							<ShareBar label={label()} value={0.8 - i * 0.15} {tone} />
						{/each}
					</div>
					<div class="flex flex-wrap items-center gap-2">
						<Button variant="primary">Save</Button>
						<Button variant="secondary">Cancel</Button>
						<Segmented
							label="View"
							options={[
								{ value: 'list', label: 'List' },
								{ value: 'table', label: 'Table' }
							]}
							value={view}
							onchange={(v) => (view = v)}
						/>
					</div>
					<TextInput label="Name" value="" placeholder="Such as oak table" />
				</div>
			{/each}
		</div>
	</Case>

	<Case
		title="Messages"
		note="What can be undone stays for 15 seconds, what is only told for 6.5. With messages kept, both wait to be closed. From three on they can be closed together."
	>
		<div class="flex flex-wrap gap-2">
			<Button variant="secondary" onclick={move}>Put an order away</Button>
			<Button
				variant="secondary"
				onclick={() => notify({ level: 'success', title: 'Prices updated' })}>Only tell</Button
			>
		</div>
	</Case>
</Page>
