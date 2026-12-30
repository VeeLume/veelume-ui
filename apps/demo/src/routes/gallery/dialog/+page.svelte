<script lang="ts">
	import { Button, ConfirmDialog, Dialog, Field, TextInput, notify } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { wait } from '$lib/gallery/stand-in';

	let open = $state<'plain' | 'long' | 'typed' | 'archive' | 'delete' | 'fails' | null>(null);
	const close = () => (open = null);
	let text = $state('Science fiction');
	let busy = $state(false);
	let problem = $state<string>();
	async function fail() {
		busy = true;
		problem = undefined;
		await wait(900);
		busy = false;
		problem = 'Two orders with them are still open.';
	}
</script>

<Page
	title="Dialogs"
	intro="Only for a decision that cannot wait. It dims the page, keeps the focus, and gives it back where it was. Something to choose by a control is a popup, and something new to fill in is a sheet."
>
	<Case
		title="Dialog"
		note="Tab stays inside. Escape, a phone's back and a press beside it close it, except that a press beside it does nothing once something was typed. The dialog draws Cancel and its verb itself, and Enter in a field presses the verb."
	>
		<div class="flex flex-wrap gap-3">
			<Button variant="secondary" onclick={() => (open = 'plain')}>Open one</Button>
			<Button variant="secondary" onclick={() => (open = 'typed')}>With a field</Button>
			<Button variant="secondary" onclick={() => (open = 'long')}>With a lot in it</Button>
		</div>
		<Dialog
			open={open === 'plain'}
			onclose={close}
			title="Which list is right?"
			cancelLabel="Keep mine"
			action={{ label: 'Take the new one', onclick: close }}
		>
			<p>Both were changed since yesterday.</p>
		</Dialog>
		<Dialog
			open={open === 'typed'}
			onclose={close}
			title="Rename the shelf"
			action={{ label: 'Rename', onclick: close, disabled: !text.trim() }}
		>
			<Field label="Name">
				<TextInput value={text} oninput={(v) => (text = v)} />
			</Field>
		</Dialog>
		<Dialog
			open={open === 'long'}
			onclose={close}
			title="A title that is much too long for a dialog, and still has to leave room for closing it"
			action={{ label: 'Take over', onclick: close }}
		>
			{#each { length: 60 } as _, i (i)}<p class="py-1">Line {i + 1}</p>{/each}
		</Dialog>
	</Case>

	<Case
		title="A question"
		note="It asks about the thing by name, and the buttons say what they do. The focus starts on Cancel, so Enter never destroys anything. An action asks by its guard, so only a question that no action asks needs this part."
	>
		<div class="flex flex-wrap gap-3">
			<Button variant="secondary" onclick={() => (open = 'archive')}>Archive a loan</Button>
			<Button variant="secondary" onclick={() => (open = 'delete')}>Delete a price list</Button>
			<Button
				variant="secondary"
				onclick={() => {
					problem = undefined;
					open = 'fails';
				}}>One that fails</Button
			>
		</div>
		<ConfirmDialog
			open={open === 'archive'}
			title="Archive the loan of Dune?"
			description="It leaves every list and can be brought back from the archive."
			confirmLabel="Archive"
			onclose={close}
			onconfirm={() => {
				close();
				notify({ level: 'success', title: 'Loan archived', source: 'Gallery' });
			}}
		/>
		<ConfirmDialog
			open={open === 'delete'}
			destructive
			title="Delete the price list of Ravensworth and Daughters Reclaimed Timber from last October?"
			description="Its 214 prices go with it."
			confirmLabel="Delete"
			onclose={close}
			onconfirm={close}
		/>
		<ConfirmDialog
			open={open === 'fails'}
			destructive
			title="Delete Elm Timber?"
			confirmLabel="Delete"
			{busy}
			{problem}
			onclose={close}
			onconfirm={() => void fail()}
		/>
	</Case>
</Page>
