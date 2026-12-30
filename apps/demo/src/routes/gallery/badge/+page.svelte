<script lang="ts">
	import { Chip, Chips, StatusBadge, Tag, type ChipItem, type StatusMap } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { loanStatusMap } from '$lib/loanStatus';

	const order: StatusMap = {
		draft: { label: () => 'Draft', tone: 'neutral' },
		new: { label: () => 'New', tone: 'primary' },
		work: { label: () => 'In progress', tone: 'info' },
		wait: { label: () => 'Waiting for wood', tone: 'warning' },
		ready: { label: () => 'Ready', tone: 'success' },
		late: { label: () => 'Late', tone: 'destructive' }
	};
	/** How things stand right now. */
	const checks: StatusMap = {
		idle: { label: () => 'Not started', tone: 'neutral', dot: true },
		busy: { label: () => 'Counting stock', tone: 'primary', dot: true },
		ok: { label: () => 'Up to date', tone: 'success', dot: true },
		old: { label: () => 'Prices are old', tone: 'warning', dot: true },
		off: { label: () => 'Printer offline', tone: 'destructive', dot: true }
	};
	/** Colours of the app's own, named in its theme. */
	const kind: StatusMap = {
		glass: { label: () => 'Glass', tone: 'hue-glass' },
		wood: { label: () => 'Wood', tone: 'hue-wood' },
		fabric: { label: () => 'Fabric', tone: 'hue-fabric' }
	};

	const everyone: ChipItem[] = [
		'Priya',
		'Tomas',
		'Ada',
		'Jun',
		'Someone whose name goes on for longer than a phone is wide, which does happen'
	].map((label) => ({ key: label, label, icon: 'account' }));
	let crew = $state(everyone.slice(0, 3));
	const others = $derived(
		everyone
			.filter((p) => !crew.some((c) => c.key === p.key))
			.map((p) => ({ value: p.key, label: p.label }))
	);
	let opened = $state(0);
</script>

<Page
	title="Badges, tags and chips"
	intro="A shape for each job. Round is a status, grey and square is a word about the thing, and an outline is something to press."
>
	<Case title="Together" note="Which one answers a click can be told without trying.">
		<div class="grid gap-3 text-sm">
			<div class="flex flex-wrap items-center gap-2">
				<h3 class="font-semibold">Kitchen for the Harlows</h3>
				<StatusBadge status="late" map={order} />
			</div>
			<div class="flex flex-wrap items-center gap-1.5">
				<span class="w-28 text-muted-foreground">Made of</span>
				<Tag label="Oak" /><Tag label="Brass" /><Tag label="Oiled" />
			</div>
			<div class="flex flex-wrap items-center gap-1.5">
				<span class="w-28 text-muted-foreground">Materials</span>
				<Chips
					label="Materials"
					items={[
						{ key: 'oak', label: 'Oak boards, 24 mm', href: '/gallery/badge' },
						{ key: 'brass', label: 'Brass hinges', href: '/gallery/badge' }
					]}
				/>
			</div>
			<div class="flex flex-wrap items-center gap-1.5">
				<span class="w-28 text-muted-foreground">Working on it</span>
				<Chips
					label="Working on it"
					items={crew.slice(0, 2)}
					onremove={(key) => (crew = crew.filter((c) => c.key !== key))}
				/>
			</div>
		</div>
	</Case>

	<Case title="Status" note="The kit's six tones. An app gives each status a word and a tone.">
		<div class="flex flex-wrap items-center gap-2">
			{#each Object.keys(order) as s (s)}<StatusBadge status={s} map={order} />{/each}
		</div>
	</Case>

	<Case
		title="How it stands now"
		note="With a dot, for checks beside each other. Only what wants something done is written in its colour."
	>
		<div class="flex flex-wrap items-center gap-2">
			{#each Object.keys(checks) as s (s)}<StatusBadge status={s} map={checks} />{/each}
		</div>
	</Case>

	<Case
		title="Colours of the app's own"
		note="For categories that are no status. The app names a hue in its theme, and the kit works out its colours for light and dark."
	>
		<div class="flex flex-wrap items-center gap-2">
			{#each Object.keys(kind) as s (s)}<StatusBadge status={s} map={kind} />{/each}
		</div>
	</Case>

	<Case
		title="A status the app does not know, and none"
		note="An unknown one shows as it came, in grey, so nothing is hidden. Without a status there is no badge."
	>
		<div class="flex flex-wrap items-center gap-3 text-sm">
			<StatusBadge status="quarantined" map={loanStatusMap} />
			<span>No badge follows:</span>
			<StatusBadge status={null} map={loanStatusMap} />
		</div>
	</Case>

	<Case title="Tags" note="Plain words, never pressed. A long one is cut off at the width it has.">
		<div class="flex max-w-64 flex-wrap items-center gap-1.5">
			<Tag label="Oak" /><Tag label="24 mm" />
			<Tag label="Air-dried for at least three years before it was cut" />
		</div>
	</Case>

	<Case
		title="Chips"
		note="They open something, they can be taken away, or both, as two buttons. On a touch screen they are larger."
	>
		<div class="flex flex-wrap items-center gap-1.5 text-sm">
			<Chip label="Opens a page" href="/gallery/badge" />
			<Chip label="Opened {opened} times" onclick={() => opened++} />
			<Chip label="Can go" onremove={() => {}} />
			<Chip label="Both" icon="document" href="/gallery/badge" onremove={() => {}} />
			<Chip label="Off" onclick={() => {}} onremove={() => {}} disabled />
		</div>
	</Case>

	<Case
		title="Taking away and adding"
		note="Remove some with the keyboard: it moves on to the chip that takes the place. Adding offers only who is not there yet, and the button goes when nobody is left."
	>
		<Chips
			label="Working on it"
			items={crew}
			onremove={(key) => (crew = crew.filter((c) => c.key !== key))}
			add={{
				label: 'Add someone',
				options: others,
				onpick: (key) => (crew = [...crew, everyone.find((p) => p.key === key)!])
			}}
		/>
	</Case>

	<Case title="None">
		<div class="grid gap-2">
			<Chips items={[]} label="Materials" />
			<Chips items={[]} label="Materials" empty="No material is linked" />
		</div>
	</Case>
</Page>
