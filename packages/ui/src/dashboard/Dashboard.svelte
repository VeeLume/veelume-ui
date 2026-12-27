<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Action } from '../actions/types.js';
	import type { KitError } from '../collection/types.js';
	import type { Failure } from '../state/types.js';
	import type { CardSize } from './types.js';

	/** What a card shows, as far as the card has to know it. A collection is one. */
	export type CardData = { hasData: boolean; error?: KitError; refresh?: () => unknown };

	/** One card an app has for its start page. */
	export type DashboardCard = {
		/** Stored with the arrangement, so it stays the same from version to version. */
		key: string;
		/** On the card, and its name while the cards are arranged. */
		title: string;
		/** Those it still reads well at. The first is its usual one. */
		sizes: readonly [CardSize, ...CardSize[]];
		note?: string;
		/** The quiet way on, at the title's end. */
		action?: Action;
		/** A list, or anything else that runs from edge to edge. */
		flush?: boolean;
		/** Its content draws the whole card: a `FigureCard`, a `LeadCard`. */
		frameless?: boolean;
		/** The collections it shows. Until all of them are here the card draws its content as
		 *  bars, and if one could not be loaded it says so in its place. */
		data?: readonly CardData[];
		/** What to draw meanwhile, for a content that needs the data to be drawn. */
		sample?: Snippet;
		/** The same for what comes from elsewhere. The card keeps its place and says so. */
		failed?: Failure;
		content: Snippet;
	};
</script>

<script lang="ts">
	/**
	 * The cards of a start page on one grid: four columns, two on a tablet, and on a
	 * phone the smallest ones side by side. A card spans the columns and rows of its
	 * size, so a large chart with small cards around it, or a main column with a side
	 * column, are only sizes.
	 *
	 * The app has the cards and says how they usually stand. The user may move them,
	 * change their size and take them off, and the app stores what comes of it
	 * (`bind:arrangement`). The button for that is the app's, in the page's header.
	 */
	import { tick } from 'svelte';
	import { access } from '../access/index.svelte.js';
	import Button from '../actions/Button.svelte';
	import PointMenu from '../actions/PointMenu.svelte';
	import Card from '../card/Card.svelte';
	import { setFill } from '../card/fill.js';
	import { getKitContext } from '../context/index.js';
	import { breakpoints } from '../theme/breakpoints.svelte.js';
	import Icon from '../icon/Icon.svelte';
	import { followPointer } from '../reorder/drag.js';
	import Handle from '../reorder/Handle.svelte';
	import { scrollToElement } from '../scroll/index.js';
	import FailedPart from '../state/FailedPart.svelte';
	import Skeleton from '../state/Skeleton.svelte';
	import { causeOf } from '../state/types.js';
	import Message from '../state/Message.svelte';
	import { boxIn, createMotion, drawnAt, type Box } from './motion.js';
	import {
		arrangementOf,
		cellsOf,
		columnsIn,
		landing,
		moveCard,
		placeToward,
		resizeCard,
		roomOf,
		showCard,
		shownIn,
		sidesOf,
		sizeAt,
		sizeToward,
		spanOf,
		type PlacedCard,
		type Way
	} from './types.js';
	import { sizeOf } from '../theme/size.js';

	let {
		cards,
		usual = undefined,
		arrangement = $bindable(null),
		arranging = $bindable(false),
		class: klass = ''
	}: {
		cards: readonly DashboardCard[];
		/** How they stand until the user changes it. Without it all of them, in the order
		 *  of `cards`; with it, those not in it are only offered. */
		usual?: readonly PlacedCard[];
		/** What the user made of it, for the app to store. `null` is the usual one. */
		arrangement?: readonly PlacedCard[] | null;
		/** Whether the cards can be moved right now. */
		arranging?: boolean;
		class?: string;
	} = $props();

	setFill('place');
	const kit = getKitContext();
	const WAYS: Record<string, Way> = {
		ArrowLeft: 'left',
		ArrowRight: 'right',
		ArrowUp: 'up',
		ArrowDown: 'down'
	};

	let grid = $state<HTMLElement | null>(null);
	let width = $state(0);
	const room = $derived(width ? roomOf(breakpoints.room(width)) : 'wide');

	function failureOf(card: DashboardCard): { cause?: string; onretry?: () => void } | undefined {
		if (card.failed) return card.failed;
		const lost = card.data?.filter((d) => d.error && !d.hasData) ?? [];
		if (!lost.length) return undefined;
		return {
			cause: causeOf(lost[0]!.error, kit.labels).text,
			onretry: lost.some((d) => d.refresh) ? () => lost.forEach((d) => d.refresh?.()) : undefined
		};
	}

	const byKey = $derived(new Map(cards.map((c) => [c.key, c])));
	const sizes = (key: string) => byKey.get(key)?.sizes ?? [];
	const stored = $derived(arrangementOf(cards, usual, arrangement));
	/** While something is held; nothing is stored before it is let go. */
	let draft = $state.raw<PlacedCard[] | null>(null);
	const list = $derived(draft ?? stored);
	const shown = $derived(shownIn(list));
	const hidden = $derived(stored.filter((p) => p.hidden));
	const cells = $derived(cellsOf(shown, room, arranging ? null : sizes));
	/** The same text as long as every card stands where it stood. */
	const layout = $derived(JSON.stringify(shown.map((p, i) => [p.key, cells[i]])));

	/** The card in the hand, and where it is drawn: under the pointer and not in its
	 *  place, which is outlined meanwhile. */
	let held = $state.raw<{ key: string; how: 'move' | 'size'; at: Box } | null>(null);
	const heldKey = $derived(held?.key ?? null);
	/** Let go last. It stays above the others while it glides to its place. */
	let front = $state<string | null>(null);
	let menu = $state<PointMenu>();
	/** Heard, not seen. */
	let said = $state('');

	/** This far before a press is a drag. */
	const SLACK = 4;
	/** Over a place this long, and the others make room. Those only passed on the way
	 *  stay as they are. */
	const PAUSE = 90;
	const same = (a: PlacedCard[], b: PlacedCard[]) => JSON.stringify(a) === JSON.stringify(b);
	const slots = () => [...(grid?.querySelectorAll<HTMLElement>(':scope > [data-card]') ?? [])];
	const cardIn = (slot: HTMLElement) => slot.firstElementChild as HTMLElement;
	const slotOf = (key: string) =>
		grid?.querySelector<HTMLElement>(`:scope > [data-card="${CSS.escape(key)}"]`) ?? null;

	function put(next: PlacedCard[]) {
		if (!same(next, stored)) arrangement = next;
	}
	function tellPlace(key: string) {
		const place = shownIn(stored).findIndex((p) => p.key === key) + 1;
		const name = byKey.get(key)?.title ?? '';
		said = kit.labels.movedTo({ name, place, count: shownIn(stored).length });
	}
	function tellSize(key: string) {
		const size = stored.find((p) => p.key === key)?.size;
		if (size) said = kit.labels.cardSize(sidesOf(size));
	}

	/** The grid as it is when something is taken, from pixels to columns and rows. It is
	 *  not measured again on the way: rows change their height as cards pass, and what
	 *  the pointer is over would change under a hand that keeps still. */
	function measure() {
		const css = getComputedStyle(grid!);
		const gap = parseFloat(css.columnGap) || 0;
		const columns = columnsIn(room);
		const wide = (grid!.getBoundingClientRect().width + gap) / columns;
		const high = sizeOf(grid!, '--tile') + gap;
		const tracks = css.gridTemplateRows.split(' ').map((t) => parseFloat(t) + gap);
		return {
			gap,
			wide,
			high,
			row: (y: number) => {
				let i = 0;
				for (; i < tracks.length - 1 && y > tracks[i]!; i++) y -= tracks[i]!;
				return i + y / (tracks[i] || high);
			}
		};
	}

	/** Takes a card until it is let go. `onmove` is told how far the pointer has gone. */
	function take(
		e: PointerEvent,
		key: string,
		how: 'move' | 'size',
		onmove: (by: { x: number; y: number }, from: Box) => { at: Box; next: PlacedCard[] },
		onkept: () => void
	) {
		const slot = slotOf(key);
		if (e.button !== 0 || held || !grid || !slot) return;
		e.preventDefault();
		e.stopPropagation();
		const from = boxIn(grid, slot);
		const start = grid.getBoundingClientRect();
		const [sx, sy] = [e.clientX - start.left, e.clientY - start.top];
		let wanted: PlacedCard[] | null = null;
		let timer: ReturnType<typeof setTimeout> | undefined;
		function want(next: PlacedCard[]) {
			if (wanted && same(next, wanted)) return;
			clearTimeout(timer);
			wanted = null;
			if (same(next, draft ?? stored)) return;
			wanted = next;
			timer = setTimeout(() => ([draft, wanted] = [wanted, null]), PAUSE);
		}
		followPointer(e, grid, {
			onmove: (x, y) => {
				// Against the grid and not the window, which may scroll meanwhile.
				const now = grid!.getBoundingClientRect();
				const by = { x: x - now.left - sx, y: y - now.top - sy };
				if (!held && Math.hypot(by.x, by.y) < SLACK) return;
				front = key;
				const { at, next } = onmove(by, from);
				held = { key, how, at };
				want(next);
			},
			onend: (keep) => {
				clearTimeout(timer);
				const next = held && (wanted ?? draft);
				held = draft = null;
				if (!keep || !next) return;
				put(next);
				onkept();
			}
		});
	}

	const between = (low: number, v: number, high: number) => Math.max(low, Math.min(high, v));

	function drag(e: PointerEvent, key: string) {
		if (!grid) return;
		const { wide, row } = measure();
		take(
			e,
			key,
			'move',
			(by, from) => {
				// Not past the sides, where it would make the page scroll sideways.
				const x = between(-8, from.x + by.x, grid!.clientWidth - from.w + 8);
				const y = from.y + by.y;
				const to = landing(draft ?? stored, key, room, { column: x / wide, row: row(y) });
				return { at: { ...from, x, y }, next: moveCard(stored, key, to) };
			},
			() => tellPlace(key)
		);
	}

	/** Set by a pull, so that letting go of the corner is not a press on it. */
	let hasPulled = false;
	function pull(e: PointerEvent, key: string) {
		hasPulled = false;
		if (!grid) return;
		const { wide, high, gap } = measure();
		const spans = sizes(key).map((s) => spanOf(s, room));
		const least = {
			w: Math.min(...spans.map((s) => s.columns)) * wide - gap,
			h: Math.min(...spans.map((s) => s.rows)) * high - gap
		};
		const most = {
			w: Math.max(...spans.map((s) => s.columns)) * wide - gap,
			h: Math.max(...spans.map((s) => s.rows)) * high - gap
		};
		(e.currentTarget as HTMLElement).focus({ preventScroll: true });
		take(
			e,
			key,
			'size',
			(by, from) => {
				hasPulled = true;
				// Its other corner stays where it was, even if the card will land elsewhere.
				const right = Math.max(from.w, Math.min(most.w, grid!.clientWidth - from.x));
				const w = between(least.w, from.w + by.x, right);
				const h = between(least.h, from.h + by.y, Math.max(from.h, most.h));
				const to = { columns: (w + gap) / wide, rows: (h + gap) / high };
				const size = (draft ?? stored).find((p) => p.key === key)!.size;
				const next = resizeCard(stored, key, sizeAt(sizes(key), size, room, to));
				return { at: { ...from, w, h }, next };
			},
			() => tellSize(key)
		);
	}

	/** Pressed and not pulled, the corner has all sizes in a menu: beside the edge of the
	 *  page there is no room to pull. */
	function choose(e: MouseEvent & { currentTarget: HTMLElement }, card: DashboardCard) {
		if (hasPulled) return void (hasPulled = false);
		const target = e.currentTarget;
		const box = target.getBoundingClientRect();
		const now = stored.find((p) => p.key === card.key)?.size;
		menu?.open(
			card.sizes.map((size) => ({
				label: kit.labels.cardSize(sidesOf(size)),
				disabled: size === now,
				onclick: () => {
					front = card.key;
					put(resizeCard(stored, card.key, size));
					tellSize(card.key);
				}
			})),
			kit.labels.sizeOf({ name: card.title }),
			{ x: box.left, y: box.bottom, target }
		);
	}

	/** The same without dragging: one place on, or to the start. */
	function placesOf(key: string): Action[] {
		const from = shown.findIndex((p) => p.key === key);
		const to = (label: string, place: number): Action => ({
			label,
			disabled: place === from,
			onclick: () => void settle(key, place)
		});
		const { labels } = kit;
		return [
			to(labels.moveLeft(), placeToward(cells, from, 'left')),
			to(labels.moveRight(), placeToward(cells, from, 'right')),
			to(labels.moveUp(), placeToward(cells, from, 'up')),
			to(labels.moveDown(), placeToward(cells, from, 'down')),
			to(labels.moveFirst(), 0)
		];
	}
	async function settle(key: string, place: number) {
		front = key;
		put(moveCard(stored, key, place));
		tellPlace(key);
		await tick();
		const slot = slotOf(key);
		if (slot) scrollToElement(slot, { move: 'jump' });
	}

	async function press(e: KeyboardEvent, key: string, what: 'place' | 'size') {
		const way = WAYS[e.key];
		if (!way || held || e.ctrlKey || e.metaKey || e.altKey) return;
		e.preventDefault();
		const button = e.currentTarget as HTMLElement;
		front = key;
		if (what === 'size') {
			const size = stored.find((p) => p.key === key)!.size;
			put(resizeCard(stored, key, sizeToward(sizes(key), size, way)));
			tellSize(key);
		} else {
			const from = shown.findIndex((p) => p.key === key);
			put(moveCard(stored, key, placeToward(cells, from, way)));
			tellPlace(key);
		}
		// It moves in the page, and an element that is moved loses the focus.
		await tick();
		button.focus({ preventScroll: true });
		const slot = slotOf(key);
		if (slot) scrollToElement(slot, { move: 'jump' });
	}

	async function add(key: string) {
		put(showCard(stored, key, true));
		await tick();
		const slot = slotOf(key);
		if (slot) scrollToElement(slot, { align: 'center' });
	}

	const motion = createMotion();
	$effect(() => motion.end);
	// Where every card is seen before anything changes, and from there to its new place.
	// Only when a place did change: the pointer moves far more often than that.
	let seen: Map<string, Box> | null = null;
	$effect.pre(() => {
		void [layout, heldKey];
		seen = grid && new Map(slots().map((s) => [s.dataset.card!, boxIn(grid!, cardIn(s))]));
	});
	$effect(() => {
		void layout;
		if (!held || !grid) return;
		const slot = slotOf(held.key);
		if (!slot) return;
		motion.stop(held.key);
		const card = cardIn(slot);
		Object.assign(card.style, drawnAt(held.at, boxIn(grid, slot)));
		return () => card.removeAttribute('style');
	});
	$effect(() => {
		void layout;
		const from = seen;
		seen = null;
		if (!grid || !from?.size) return;
		if (access.still) return motion.end();
		motion.rest();
		const moving = slots().filter((s) => s.dataset.card !== heldKey);
		const places = moving.map((s) => boxIn(grid!, s));
		moving.forEach((s, i) => {
			const key = s.dataset.card!;
			const at = from.get(key);
			if (at) motion.send(key, cardIn(s), at, places[i]!);
			else cardIn(s).animate([{ opacity: 0 }, { opacity: 1 }], 200);
		});
		for (const key of from.keys()) if (!slotOf(key)) motion.stop(key);
	});
</script>

{#snippet content(card: DashboardCard)}
	<svelte:boundary onerror={(e) => console.error(e)}>
		{#if card.data}
			<Skeleton on={card.data.some((d) => !d.hasData)} sample={card.sample ?? card.content}>
				{@render card.content()}
			</Skeleton>
		{:else}
			{@render card.content()}
		{/if}
		{#snippet failed(_: unknown, again: () => void)}
			{#if card.frameless}
				<Card title={card.title}><FailedPart onretry={again} /></Card>
			{:else}
				<FailedPart onretry={again} class={card.flush ? 'p-(--pad)' : ''} />
			{/if}
		{/snippet}
	</svelte:boundary>
{/snippet}

<div class="flex min-w-0 flex-col gap-(--gap) {klass}">
	{#if arranging}
		<div
			class="sticky top-0 z-20 flex flex-col gap-2 rounded-lg border border-border bg-popover p-2 pl-(--pad)
			       text-sm text-popover-foreground"
		>
			<div class="flex flex-wrap items-center justify-end gap-2">
				<p class="min-w-48 flex-1 text-muted-foreground">{kit.labels.arrangeHint()}</p>
				<Button variant="ghost" disabled={!arrangement} onclick={() => (arrangement = null)}
					>{kit.labels.arrangeReset()}</Button
				>
				<Button onclick={() => (arranging = false)}>{kit.labels.arrangeDone()}</Button>
			</div>
			{#if hidden.length}
				<div class="flex flex-wrap items-center gap-2 pr-2 pb-1">
					<span class="text-muted-foreground">{kit.labels.notShown()}</span>
					{#each hidden as p (p.key)}
						{@const name = byKey.get(p.key)?.title ?? ''}
						<Button
							variant="secondary"
							title={kit.labels.showOne({ name })}
							onclick={() => add(p.key)}><Icon icon="add" />{name}</Button
						>
					{/each}
				</div>
			{/if}
		</div>
	{/if}

	{#if !shown.length}
		<Message
			icon="dashboard"
			title={kit.labels.noCards()}
			action={arranging
				? undefined
				: { label: kit.labels.arrangeCards(), onclick: () => (arranging = true) }}
		/>
	{/if}

	<div
		bind:this={grid}
		bind:clientWidth={width}
		class="vk-dashboard relative grid gap-(--gap)"
		style="grid-template-columns:repeat({columnsIn(room)},minmax(0,1fr))"
	>
		{#each shown as p, i (p.key)}
			{@const card = byKey.get(p.key)!}
			{@const cell = cells[i]!}
			{@const lifted = heldKey === p.key}
			{@const failure = failureOf(card)}
			<div
				data-card={p.key}
				class="relative min-w-0 rounded-lg {front === p.key ? 'z-10' : ''} {lifted
					? 'bg-muted outline-2 -outline-offset-2 outline-outline outline-dashed'
					: ''}"
				style="grid-area:{cell.row + 1}/{cell.column + 1}/span {cell.rows}/span {cell.columns}"
			>
				<!-- One child as high as the place, which grows with a text that needs more. -->
				<div
					class="relative grid h-full min-w-0 grid-cols-[minmax(0,1fr)] rounded-lg {lifted
						? 'shadow-md'
						: ''}"
				>
					<div class="grid min-w-0 grid-cols-[minmax(0,1fr)]" inert={arranging}>
						{#if card.frameless && !failure}
							{@render content(card)}
						{:else}
							<Card
								title={card.title}
								note={card.note}
								action={card.action}
								flush={card.flush && !failure}
							>
								{#if failure}<FailedPart {...failure} />{:else}{@render content(card)}{/if}
							</Card>
						{/if}
					</div>
					{#if arranging}
						<!-- A mouse takes the card anywhere. A finger scrolls the page there, and takes it
						     by the handle, which is also where the keys are. -->
						<!-- svelte-ignore a11y_no_static_element_interactions -->
						<div
							class="absolute inset-0 rounded-lg border border-outline bg-card/40 select-none {lifted
								? 'cursor-grabbing'
								: 'cursor-grab'}"
							onpointerdown={(e) => e.pointerType === 'mouse' && drag(e, p.key)}
						>
							<div
								class="absolute top-1 right-1 flex rounded-md border border-border bg-popover text-popover-foreground"
							>
								<Handle
									name={card.title}
									held={lifted}
									hint={kit.labels.moveCardHint()}
									onpointerdown={(e) => drag(e, p.key)}
									onkeydown={(e) => press(e, p.key, 'place')}
									onblur={() => {}}
									places={() => placesOf(p.key)}
								/>
								<Button
									variant="ghost"
									size="icon"
									title={kit.labels.hideOne({ name: card.title })}
									onclick={() => put(showCard(stored, p.key, false))}><Icon icon="hide" /></Button
								>
							</div>
							{#if card.sizes.length > 1}
								<button
									type="button"
									class="vk-control absolute right-1 bottom-1 grid size-(--control) cursor-nwse-resize
									       touch-none place-items-center rounded-md border border-border bg-popover
									       text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2
									       focus-visible:ring-ring focus-visible:outline-none"
									aria-label={kit.labels.sizeOf({ name: card.title })}
									data-tip={held ? undefined : kit.labels.sizeHint()}
									onpointerdown={(e) => pull(e, p.key)}
									onclick={(e) => choose(e, card)}
									onkeydown={(e) => press(e, p.key, 'size')}><Icon icon="resize" /></button
								>
							{/if}
							{#if lifted && held?.how === 'size'}
								<span
									class="absolute right-12 bottom-2 rounded-md bg-popover px-2 py-1 text-xs text-popover-foreground"
									>{kit.labels.cardSize(sidesOf(p.size))}</span
								>
							{/if}
						</div>
					{/if}
				</div>
			</div>
		{/each}
	</div>
	<p class="sr-only" aria-live="polite">{said}</p>
	<PointMenu bind:this={menu} />
</div>
