<script lang="ts">
	import { Links, type RowLink } from '@veelume/ui/lab';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';

	const ours = [
		'Oak boards',
		'Ash boards',
		'Beech boards',
		'Veneer',
		'Hinges',
		'Rails',
		'Oil',
		'Lacquer',
		'Glue',
		'Sandpaper'
	];
	const theirs = [
		'Hardwood, planed',
		'Hardwood, rough',
		'Sheets and veneers from sustainable forests',
		'Fittings',
		'Surfaces',
		'Adhesives',
		'Abrasives'
	];
	const links: RowLink[] = [
		{ from: 'Oak boards', to: 'Hardwood, planed', weight: 1 },
		{ from: 'Oak boards', to: 'Hardwood, rough', weight: 0.3 },
		{ from: 'Ash boards', to: 'Hardwood, planed', weight: 0.5 },
		{ from: 'Beech boards', to: 'Hardwood, rough', weight: 0.2 },
		{ from: 'Veneer', to: theirs[2], weight: 0.4 },
		{ from: 'Hinges', to: 'Fittings', weight: 0.2 },
		{ from: 'Rails', to: 'Fittings', weight: 0.1 },
		{ from: 'Oil', to: 'Surfaces' },
		{ from: 'Lacquer', to: 'Surfaces', open: true },
		{ from: 'Glue', to: 'Adhesives' },
		{ from: 'Sandpaper', to: 'Abrasives' }
	];
	const with_ = (name: string) =>
		links
			.filter((l) => l.from === name || l.to === name)
			.map((l) => (l.from === name ? l.to : l.from));

	let left = $state<HTMLElement | null>(null);
	let right = $state<HTMLElement | null>(null);
	let lit = $state<string | null>(null);
</script>

{#snippet rows(names: string[])}
	{#each names as name (name)}
		<li data-key={name}>
			<button
				type="button"
				class="w-full px-(--pad) py-2 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset
				       {lit === name ? 'bg-accent' : 'hover:bg-muted'}"
				aria-pressed={lit === name}
				onclick={() => (lit = lit === name ? null : name)}
			>
				<span class="block truncate font-medium">{name}</span>
				<span class="block truncate text-xs text-muted-foreground"
					>With {with_(name).join(' and ')}</span
				>
			</button>
		</li>
	{/each}
{/snippet}

<Page
	title="Lines between two lists"
	intro="What belongs together, when it is spread over two lists. In the lab: only one app uses it so far, and it may still change."
>
	<Case
		title="Our names and the supplier's"
		note="Select a row to see its lines alone. Scroll a list: a line to a row out of sight ends dotted at the edge, and a button there goes to it. The dashed one is not settled yet."
		frame={false}
	>
		<div
			class="grid h-80 grid-cols-[minmax(0,1fr)_minmax(3rem,8rem)_minmax(0,1fr)] overflow-hidden rounded-lg border border-border bg-card"
		>
			<ul bind:this={left} class="overflow-y-auto" aria-label="Our names">{@render rows(ours)}</ul>
			<Links {left} {right} {links} {lit} class="border-x border-border bg-layer" />
			<ul bind:this={right} class="overflow-y-auto" aria-label="The supplier's names">
				{@render rows(theirs)}
			</ul>
		</div>
	</Case>
</Page>
