<script lang="ts">
	import { Button, Popup } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';

	const spots = [
		{ side: 'bottom', align: 'start', label: 'Below, on its start' },
		{ side: 'bottom', align: 'end', label: 'Below, on its end' },
		{ side: 'top', align: 'start', label: 'Above' },
		{ side: 'right', align: 'start', label: 'Beside it' }
	] as const;
	let open = $state<string | null>(null);
	const toggle = (id: string) => (open = open === id ? null : id);
</script>

<Page
	title="Popup"
	intro="A panel that belongs to a control, such as filters or a calendar. It opens right by the control at every width. A press outside, Escape, or the control again closes it. For a list of things to do there is the menu."
>
	<Case
		title="Where it opens"
		note="With a gap of 4 px, sharing an edge with its control. Where that side has no room it takes the other one."
	>
		<div class="flex flex-wrap gap-3">
			{#each spots as s (s.label)}
				<div class="relative">
					<Button variant="secondary" onclick={() => toggle(s.label)}>{s.label}</Button>
					<Popup
						open={open === s.label}
						onclose={() => (open = null)}
						side={s.side}
						align={s.align}
						label={s.label}
						class="w-56 p-3 text-sm"
					>
						Resize the window until it no longer fits here.
					</Popup>
				</div>
			{/each}
		</div>
	</Case>

	<Case
		title="More than fits"
		note="As high as the room there is, then it scrolls. The page behind it stays where it is."
	>
		<div class="relative w-fit">
			<Button variant="secondary" onclick={() => toggle('long')}>Open a long one</Button>
			<Popup open={open === 'long'} onclose={() => (open = null)} label="Rows" class="w-64 p-2">
				{#each { length: 60 } as _, i (i)}<p class="px-2 py-1 text-sm">Row {i + 1}</p>{/each}
			</Popup>
		</div>
	</Case>
</Page>
