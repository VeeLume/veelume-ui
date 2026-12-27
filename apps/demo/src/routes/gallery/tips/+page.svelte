<script lang="ts">
	import { Actions, Button, Explain, Icon, getKitContext, type ExplainRow } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { keys } from '$lib/keys';

	const f = getKitContext().format;
	const nothing = () => {};

	const parts: ExplainRow[] = $derived([
		{ label: 'Boards, 14 m² at 38.50', value: f.money(539) },
		{ label: 'Oil and glue', value: f.money(42.8) },
		{ label: 'Work, 6 hours', value: f.money(330) },
		{ label: 'Together', value: f.money(911.8), as: 'sum' }
	]);
	const blocks: ExplainRow[] = $derived([
		{ label: 'In the store', as: 'heading' },
		{ label: 'Rack 3', value: '60 m' },
		{ label: 'Rack 7', value: '24 m' },
		{ label: 'On the way', as: 'heading' },
		{ label: 'Elm Timber, from Monday', value: '120 m' }
	]);
	const long =
		'This one has far more to say than a tooltip should, and still stays narrow enough to read, on two or three lines';
</script>

<Page
	title="Tooltips and explanations"
	intro="A tooltip names what has no words of its own, and shows its shortcut. An explanation says how a value came about. Whatever somebody has to read belongs on the page and into neither."
>
	<Case
		title="Tooltips"
		note="They come after a moment of rest, and at once when the focus arrives by key. The next one beside it follows without waiting."
	>
		<div class="flex flex-wrap items-center gap-3">
			<Button size="icon" variant="ghost" title="Refresh"
				><Icon icon="refresh" size="control" /></Button
			>
			<Button size="icon" variant="ghost" title="Add"><Icon icon="add" size="control" /></Button>
			<Button size="icon" variant="ghost" title={long}><Icon icon="info" size="control" /></Button>
			<Actions
				primary={{ label: 'New loan', icon: 'add', shortcut: keys.newLoan, onclick: nothing }}
			/>
		</div>
	</Case>

	<Case
		title="Cut off, or readable already"
		note="The same words twice. A tooltip that only repeats what can be read does not show, so only the left one has one."
	>
		<div class="flex gap-6 text-sm">
			<span class="block w-28 truncate" data-tip="Ravensworth and Daughters"
				>Ravensworth and Daughters</span
			>
			<span class="block" data-tip="Ravensworth and Daughters">Ravensworth and Daughters</span>
		</div>
	</Case>

	<Case
		title="How a value came about"
		note="Rest on it, reach it with Tab, or tap it. The pointer can go over to the card."
	>
		<div class="flex flex-wrap gap-x-10 gap-y-3 text-sm">
			<div>Price <Explain title="Price of one table" rows={parts}>{f.money(911.8)}</Explain></div>
			<div>Oak boards <Explain title="Oak boards" rows={blocks}>204 m</Explain></div>
			<div>
				Lead time
				<Explain
					title="Lead time"
					note="The middle of the last ten orders. The slowest took 31 days."
				>
					12 days
				</Explain>
			</div>
			<div>
				Margin
				<Explain title="Margin" note="Nobody has entered what this one is sold for."
					>Unknown</Explain
				>
			</div>
		</div>
	</Case>
</Page>
