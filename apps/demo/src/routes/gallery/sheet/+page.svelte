<script lang="ts">
	import { Actions, Button, Field, NumberInput, Sheet, TextInput } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';

	let bottom = $state(false);
	let side = $state(false);
	let long = $state(false);
	let name = $state('');
	let amount = $state<number | null>(null);
	const start = () => {
		name = '';
		amount = null;
		side = true;
	};
</script>

<Page
	title="Sheets"
	intro="A panel at the edge of the page. At the side it makes something new without leaving the list, at the bottom it answers a tap at the bottom of a phone. A record is read in the pane beside the list, and a question that needs an answer is a dialog."
>
	<Case
		title="At the side"
		note="The first field is ready to type in. Escape closes it. So does a press beside it, until something has been typed. On a phone it comes from below and takes nearly the whole screen."
	>
		<div class="flex flex-wrap gap-3">
			<Button variant="secondary" onclick={start}>New material</Button>
			<Button variant="secondary" onclick={() => (long = true)}>With a lot in it</Button>
		</div>
		<Sheet open={side} at="side" title="New material" onclose={() => (side = false)}>
			{#snippet actions()}
				<Actions primary={{ label: 'Create', onclick: () => (side = false), disabled: !name }} />
			{/snippet}
			<div class="grid gap-4">
				<Field label="Name">
					<TextInput value={name} oninput={(v) => (name = v)} />
				</Field>
				<Field label="In stock">
					<NumberInput value={amount} unit="m²" onchange={(v) => (amount = v)} />
				</Field>
			</div>
		</Sheet>
		<Sheet
			open={long}
			at="side"
			title="A name so long that it has to give way to what stands beside it"
			onclose={() => (long = false)}
		>
			{#snippet actions()}
				<Actions primary={{ label: 'Take over', onclick: () => (long = false) }} />
			{/snippet}
			<div class="text-sm">
				{#each { length: 60 } as _, i (i)}<p class="py-1">Line {i + 1}</p>{/each}
			</div>
		</Sheet>
	</Case>

	<Case title="At the bottom" note="As high as what is in it. More in a phone's bar opens one.">
		<Button variant="secondary" onclick={() => (bottom = true)}>Open the sheet</Button>
		<Sheet open={bottom} title="Stock" onclose={() => (bottom = false)}>
			<p class="px-(--pad) pb-6 text-sm text-muted-foreground">
				Escape and a tap beside it close it.
			</p>
		</Sheet>
	</Case>
</Page>
