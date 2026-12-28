<script lang="ts">
	/**
	 * The bar at the top of a page, or of an open record: what this is, its views,
	 * and what can be done with it.
	 *
	 * With `onback` it is a record's header. That one difference decides the rest:
	 *
	 *   - the way back shows where list and record take turns. Beside its list a
	 *     record needs none, and its title lines up with what is under it; a record
	 *     that is a page of its own sets `backAlways`.
	 *   - on a phone its views stand in the bottom bar in place of the sections,
	 *     and its title opens a list of the other records.
	 *
	 * Without it, it is the page's. On a phone its title opens a list of the
	 * section's sub pages, and it leaves the screen to an open record's header.
	 *
	 * The views sit in the middle of the bar. Where they do not fit beside the
	 * title and the actions they take the row below. On a record neither depends on
	 * how long its name is or which actions it has right now, so the views stay
	 * where they are from one view to the next, from one record to the next, and
	 * while it is edited.
	 */
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import Bar from '../actions/Bar.svelte';
	import { setActionRoom } from '../actions/room.js';
	import Icon from '../icon/Icon.svelte';
	import Age from '../state/Age.svelte';
	import { getKitContext } from '../context/index.js';
	import { peekShellContext, type RecordViews } from '../shell/context.svelte.js';
	import { peekSurfaceContext } from '../surface/context.js';
	import { breakpoints } from '../theme/breakpoints.svelte.js';
	import ChoiceDrop from './ChoiceDrop.svelte';
	import ScopePicker from './ScopePicker.svelte';
	import ViewTabs from './ViewTabs.svelte';
	import { nameDocument } from './title.js';
	import { currentView, type Choice, type Scope, type ViewItem } from './types.js';

	let {
		title,
		scope = undefined,
		onback = undefined,
		backAlways = false,
		views = [],
		view = undefined,
		onview = undefined,
		others = undefined,
		age = undefined,
		actions = undefined,
		class: klass = ''
	}: {
		title: string;
		/** The year or account the whole page is about, picked beside the title. */
		scope?: Scope;
		/** Makes it a record's header, and is the way back to its list. */
		onback?: () => void;
		/** For a record with no list beside it at any width. */
		backAlways?: boolean;
		/** With `href` they are links, without it `onview` is told. On a record
		 *  give each an icon: on a phone they stand in the bottom bar. */
		views?: readonly ViewItem[];
		/** Which view is showing. Views with links may leave it to the address. */
		view?: string;
		onview?: (value: string) => void;
		/** Where the title leads on a phone. Left out, a page offers its section's
		 *  sub pages, and a record in a surface the rows of the list, if they have
		 *  an `href`. An empty list leaves the title plain. */
		others?: readonly Choice[];
		/** Says how old the page's data is, past the limit the page sets. */
		age?: { at: number | undefined; limit: number; onrefresh?: () => void; busy?: boolean };
		/** Put an `<Actions>` here; the tiers do the rest. */
		actions?: Snippet;
		class?: string;
	} = $props();

	const kit = getKitContext();
	const shell = peekShellContext();
	const surface = peekSurfaceContext();

	const record = $derived(!!onback);
	/** List and record take turns at this width. */
	const alone = $derived(!(surface?.beside ?? breakpoints.isSplit));
	const showBack = $derived(record && (alone || backAlways));
	const hidden = $derived(!record && alone && !!shell?.hasRecord);

	$effect(() => nameDocument(title, record ? 2 : 1));

	const current = $derived(currentView(views, view, page.url.pathname));

	const mine: RecordViews = {
		get views() {
			return views;
		},
		get view() {
			return current;
		},
		pick: (value) => onview?.(value)
	};
	$effect(() => {
		if (!record || !alone || !shell) return;
		return shell.registerRecord(mine);
	});

	// One view is no choice.
	const tabs = $derived(views.length > 1 && shell?.barViews !== mine);

	// ── the title's list ─────────────────────────────────────────────────────
	const place = $derived(shell?.current);
	const choices = $derived.by((): readonly Choice[] => {
		if (record ? !alone : !shell?.showBottom) return [];
		if (others) return others;
		if (!record) {
			return (place?.section?.pages ?? []).map((p) => ({
				key: p.path,
				label: p.label,
				icon: p.icon,
				count: p.count?.(),
				href: p.path,
				current: p === place?.page
			}));
		}
		const rows = surface?.visible ?? [];
		if (!rows[0]?.href) return [];
		return rows.map((r) => ({
			key: r.key,
			label: r.title,
			detail: r.subtitle,
			href: r.href,
			current: r.key === surface?.selected
		}));
	});
	const listName = $derived(
		(record ? (place?.page ?? place?.section) : place?.section)?.label ?? kit.labels.openAnother()
	);

	// ── where the views fit ──────────────────────────────────────────────────
	/** A long title gives way to the views down to this, then they move. */
	const TITLE = $derived(240 * breakpoints.scale);
	/** What a record's actions may take without moving its views: Save and Cancel, at
	 *  about 8 px a letter, two insets, an icon and the gap. */
	const forActions = $derived(
		(kit.labels.saveChanges({ count: 10 }) + kit.labels.cancel()).length * 8 * breakpoints.scale +
			80
	);
	/** The back button and the gap after it. */
	const BACK = $derived(36 * breakpoints.scale + 16);
	/** The arrow after a title that opens a list, and the gap before it. */
	const ARROW = 24;
	let width = $state(0);
	let titleWidth = $state(0);
	let viewsWidth = $state(0);
	let actionsWidth = $state(0);
	let scopeWidth = $state(0);
	const lead = $derived(
		(showBack ? BACK : 0) +
			(record ? TITLE : Math.min(titleWidth + (choices.length > 1 ? ARROW : 0), TITLE)) +
			(scope ? scopeWidth + 8 : 0)
	);
	const tail = $derived(record && actions ? Math.max(actionsWidth, forActions) : actionsWidth);
	const beside = $derived(lead + viewsWidth + tail + 72 <= width);

	/** On a phone the title keeps this beside the actions, for as long as they can fold. */
	const TITLE_GOOD = $derived(104 * breakpoints.scale);
	/** And this beside the words of the main action, which come before it. */
	const TITLE_LEAST = $derived(56 * breakpoints.scale);
	/** A record's name takes a second line on a phone before it is cut off: the page
	 *  may not say it again. A page's title stays on one, its width places the views. */
	const nameClass = $derived(
		record && alone
			? 'line-clamp-2 text-left leading-[1.15] wrap-break-word hyphens-auto'
			: 'block truncate'
	);
	/** The inset at both ends and the gap before the actions. */
	const EDGES = 40;
	setActionRoom(() => {
		if (!width) return undefined;
		const free = width - EDGES - (showBack ? BACK : 0) - (scope ? scopeWidth + 8 : 0);
		return { room: free - TITLE_GOOD, most: free - TITLE_LEAST };
	});

	// By hand: the text is an inline box, which a resize observer does not see.
	let text = $state<HTMLElement | null>(null);
	$effect(() => {
		void [title, width, viewsWidth, actionsWidth];
		if (text) titleWidth = Math.ceil(text.getBoundingClientRect().width);
	});
</script>

{#if !hidden}
	<div class="shrink-0 {klass}" bind:clientWidth={width} data-region>
		<Bar line={!tabs || beside}>
			<div
				class="flex items-center gap-2"
				style="flex: 1 1 0; min-width: {tabs && beside ? lead : 0}px"
			>
				{#if showBack}
					<button
						type="button"
						onclick={onback}
						aria-label={kit.labels.back()}
						class="vk-control inline-flex size-(--control) shrink-0 items-center justify-center
						       rounded-sm transition-colors hover:bg-muted focus-visible:ring-2
						       focus-visible:ring-ring focus-visible:outline-none"
					>
						<Icon icon="back" size="control" />
					</button>
				{/if}

				<svelte:element
					this={record && !backAlways && !alone ? 'h2' : 'h1'}
					class="min-w-0 text-base font-semibold {scope ? '' : 'flex-1'}"
				>
					{#if choices.length > 1}
						<ChoiceDrop
							label={listName}
							{choices}
							triggerClass="vk-control -mx-2 flex h-(--control) max-w-[calc(100%+1rem)] items-center gap-1.5
							       rounded-sm px-2 transition-colors hover:bg-muted focus-visible:ring-2
							       focus-visible:ring-ring focus-visible:outline-none"
						>
							<span class={nameClass}><span bind:this={text}>{title}</span></span>
							<Icon icon="expand" />
						</ChoiceDrop>
					{:else}
						<span class={nameClass}><span bind:this={text}>{title}</span></span>
					{/if}
				</svelte:element>
				{#if scope}
					<div class="flex max-w-1/2 shrink-0" bind:offsetWidth={scopeWidth}>
						<ScopePicker {scope} />
					</div>
				{/if}
			</div>

			{#if tabs && beside}
				<ViewTabs {views} view={current} {onview} bind:naturalWidth={viewsWidth} />
			{/if}

			{#if actions || (age && !alone) || (tabs && beside)}
				<!-- As wide as the title's side, which is what puts the views in the
				     middle for as long as both sides fit. -->
				<div
					class="flex justify-end"
					style={tabs && beside ? `flex: 1 1 0; min-width: ${tail}px` : 'flex: none'}
				>
					{#if actions || age}
						<div class="flex shrink-0 items-center gap-3" bind:offsetWidth={actionsWidth}>
							{#if age && !alone}<Age {...age} />{/if}
							{@render actions?.()}
						</div>
					{/if}
				</div>
			{/if}
		</Bar>

		{#if age && alone}
			<Age {...age} class="border-b border-border px-(--pad) py-1.5" />
		{/if}

		{#if tabs && !beside}
			<!-- The first label lines up with the title: a tab has 10px beside it. -->
			<div class="border-b border-border px-[calc(var(--pad)-10px)]">
				<ViewTabs
					{views}
					view={current}
					{onview}
					bind:naturalWidth={viewsWidth}
					class="h-(--control)"
				/>
			</div>
		{/if}
	</div>
{/if}
