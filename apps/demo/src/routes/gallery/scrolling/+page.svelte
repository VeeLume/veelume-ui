<script lang="ts">
	import {
		Button,
		Dialog,
		Segmented,
		Surface,
		createScroller,
		scrollToElement,
		type Row,
		type ScrollHow
	} from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { staticBrowse } from '$lib/gallery/fixtures.svelte';

	let move = $state('smooth');
	let align = $state('nearest');
	const how = $derived({ move, align } as ScrollHow);

	// ── a box of the page's own ──
	const box = createScroller();
	const chapters = ['Wood', 'Joints', 'Glue', 'Sanding', 'Oil', 'Lacquer', 'Care'];

	// ── a long list ──
	const list = createScroller();
	const orders: Row[] = Array.from({ length: 5000 }, (_, i) => ({
		key: String(i + 1),
		title: `Order ${i + 1}`,
		subtitle: i % 7 === 0 ? 'With a note that needs a second line in this row' : undefined
	}));
	const browse = staticBrowse();
	const descriptor = {
		sources: () => orders,
		derive: (rows: Row[]) => rows,
		searchIn: (r: Row) => [r.title]
	};

	// ── a dialog ──
	const terms = createScroller();
	let open = $state(false);

	let here = $state<HTMLElement | null>(null);
</script>

<Page
	title="Scrolling to something"
	intro="Every part that scrolls can be moved from outside, smoothly or at once. Smooth is for a view that moves because of something done elsewhere, so the eye can follow. At once is for a view that opens, and for keys that are held down."
>
	<div class="flex flex-wrap gap-(--gap)">
		<Segmented
			label="How it moves"
			value={move}
			onchange={(v) => (move = v)}
			options={[
				{ value: 'smooth', label: 'Smooth' },
				{ value: 'jump', label: 'At once' }
			]}
		/>
		<Segmented
			label="Where it ends up"
			value={align}
			onchange={(v) => (align = v)}
			options={[
				{ value: 'nearest', label: 'Nearest' },
				{ value: 'start', label: 'Start' },
				{ value: 'center', label: 'Centre' },
				{ value: 'end', label: 'End' }
			]}
		/>
	</div>

	<Case
		title="A list with 5,000 rows"
		note="Only the rows in view exist, so the list finds the others by their key. Across a long way only the last stretch is seen moving."
		frame={false}
	>
		<div class="mb-2 flex flex-wrap gap-2">
			{#each ['3', '40', '2500', '4990'] as key (key)}
				<Button variant="secondary" onclick={() => list.to(key, how)}>Order {key}</Button>
			{/each}
			<Button variant="ghost" onclick={() => list.toStart(how)}>To the start</Button>
			<Button variant="ghost" onclick={() => list.toEnd(how)}>To the end</Button>
		</div>
		<div class="flex h-72 overflow-hidden rounded-lg border border-border bg-card">
			<Surface.Root {descriptor} {browse}>
				<Surface.List scroll={list} />
			</Surface.Root>
		</div>
	</Case>

	<Case
		title="A box of the page's own"
		note="Any box takes part with an attachment. Its content is found by its key or its id, and a heading that stays over it is kept clear."
		frame={false}
	>
		<div class="mb-2 flex flex-wrap gap-2">
			{#each chapters as c (c)}
				<Button variant="secondary" onclick={() => box.to(`chapter-${c}`, how)}>{c}</Button>
			{/each}
		</div>
		<div
			class="h-56 scroll-pt-9 overflow-y-auto rounded-lg border border-border bg-card text-sm"
			{@attach box.connect}
		>
			<p class="sticky top-0 flex h-9 items-center border-b border-border bg-card px-(--pad)">
				The workshop's handbook
			</p>
			{#each chapters as c (c)}
				<section id="chapter-{c}" class="px-(--pad) py-3">
					<h3 class="font-semibold">{c}</h3>
					<p class="text-muted-foreground">
						What to know about {c.toLowerCase()} before the first cut, what it costs, and where it is
						kept.
					</p>
				</section>
			{/each}
		</div>
	</Case>

	<Case title="In a dialog" note="Pages, panes, sheets and panels take a scroller in the same way.">
		<Button variant="secondary" onclick={() => (open = true)}>Read the terms</Button>
		<Dialog
			{open}
			onclose={() => (open = false)}
			title="Terms"
			scroll={terms}
			action={{ label: 'Accept', onclick: () => (open = false) }}
		>
			<div class="mb-3 flex gap-2">
				<Button variant="secondary" onclick={() => terms.toEnd(how)}>To the end</Button>
			</div>
			{#each { length: 14 }, i (i)}
				<p class="pb-3">
					{i + 1}. What was ordered is made as drawn. Whoever changes the drawing afterwards pays
					for the wood that was already cut.
				</p>
			{/each}
			<Button variant="secondary" onclick={() => terms.toStart(how)}>To the start</Button>
		</Dialog>
	</Case>

	<Case
		title="Something on this page"
		note="For what one has at hand there is no box to name. Every box around it moves if it has to."
	>
		<Button variant="secondary" onclick={() => here && scrollToElement(here, how)}
			>Show the last line</Button
		>
		<div class="mt-3 h-32 overflow-y-auto rounded-md bg-muted p-3 text-sm">
			{#each { length: 12 }, i (i)}<p class="py-1">Line {i + 1}</p>{/each}
			<p bind:this={here} class="py-1 font-medium">The last line</p>
		</div>
	</Case>
</Page>
