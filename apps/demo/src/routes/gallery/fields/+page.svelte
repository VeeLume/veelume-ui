<script lang="ts">
	import { Card, Field, SearchField, TextInput } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';

	let name = $state('Oak shelf');
	let mail = $state('ada@');
	let note = $state(
		'Collect from the yard on Friday.\nThe long boards go on the roof, the short ones in the back.'
	);
	let length = $state('240');
	let stored = $state('Workshop north');
	let query = $state('');
	let full = $state('oak boards, planed');
	const things = ['Oak shelf', 'Ash table', 'Beech bench', 'Larch door'];
	const found = $derived(things.filter((t) => t.toLowerCase().includes(query.toLowerCase())));
</script>

<div class="grid max-w-2xl gap-6">
	<div>
		<h1 class="text-lg font-semibold">Fields</h1>
		<p class="text-sm text-muted-foreground">
			A field has an edge that can be seen on its own, on the page and on a card. The accent marks
			the one you are in.
		</p>
	</div>

	<Case
		title="Label, field, one line below"
		note="The label stays above and never moves into the field. Only what may be left out is marked. An error takes the hint's place and says what would be right."
	>
		<div class="grid gap-4 sm:grid-cols-2">
			<Field label="Name"><TextInput value={name} oninput={(v) => (name = v)} /></Field>
			<Field label="Nickname" optional hint="Shown on the label of the crate.">
				<TextInput value="" placeholder="Shelf" oninput={() => {}} />
			</Field>
			<Field
				label="E-mail"
				error={mail.includes('.')
					? null
					: 'The part after the @ is missing, for example ada@example.com'}
			>
				<TextInput type="email" value={mail} oninput={(v) => (mail = v)} />
			</Field>
			<Field label="Length"
				><TextInput unit="cm" value={length} oninput={(v) => (length = v)} /></Field
			>
			<Field label="Order number" hint="Given by the system.">
				<TextInput value="1042" disabled />
			</Field>
			<Field label="A label that is much longer than the field it stands above, in two lines">
				<TextInput value="" oninput={() => {}} />
			</Field>
		</div>
	</Case>

	<Case
		title="Several lines"
		note="Grows with its text instead of scrolling inside a box. Type a few lines."
	>
		<Field label="Note"><TextInput multiline value={note} oninput={(v) => (note = v)} /></Field>
	</Case>

	<Case
		title="Heard once"
		note="onchange reports a new value on leaving or on Enter, and Escape puts the old one back. For a value that is stored by itself."
	>
		<Field label="Workshop" hint={`Stored: ${stored}`}>
			<TextInput value={stored} onchange={(v) => (stored = v)} />
		</Field>
	</Case>

	<Case title="Search" note="The X or Escape empties it, and the focus stays.">
		<div class="grid gap-4 sm:grid-cols-2">
			<div class="grid content-start gap-2">
				<SearchField value={query} placeholder="Search products" onsearch={(q) => (query = q)} />
				<p class="text-sm text-muted-foreground">{found.join(', ') || 'Nothing matches'}</p>
			</div>
			<SearchField value={full} onsearch={(q) => (full = q)} />
		</div>
	</Case>

	<Case title="On a card" note="The same edge has to hold on white." frame={false}>
		<Card title="Delivery">
			<Field label="Street"><TextInput value="Hafenstraße 12" oninput={() => {}} /></Field>
		</Card>
	</Case>
</div>
