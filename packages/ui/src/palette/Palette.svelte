<script lang="ts">
	/**
	 * Ctrl+K: one field that finds pages, records and actions. A shell part, put
	 * anywhere inside `Shell.Root`; the sidebar and the bar's More then lead to it.
	 *
	 * The pages come from the navigation, the actions from what is on screen, so an
	 * app adds only its records and what can be done from everywhere.
	 */
	import { onMount, tick } from 'svelte';
	import { goto } from '$app/navigation';
	import Guarded from '../actions/Guarded.svelte';
	import Spinner from '../actions/Spinner.svelte';
	import { isReady, type Action } from '../actions/types.js';
	import { getKitContext } from '../context/index.js';
	import Dialog from '../dialog/Dialog.svelte';
	import { createLookup } from '../form/lookup.svelte.js';
	import SearchField from '../form/SearchField.svelte';
	import Icon from '../icon/Icon.svelte';
	import { bindShortcut, isShortcut, kitKeys } from '../keys/index.js';
	import Keys from '../keys/Keys.svelte';
	import { getShellContext } from '../shell/context.svelte.js';
	import { shortcutsPath } from '../settings/types.js';
	import type { NavItem } from '../shell/types.js';
	import { offered } from './offers.js';
	import { ranked, type Found } from './types.js';
	import { scrollToElement } from '../scroll/index.js';

	let {
		records = undefined,
		actions = [],
		pages = []
	}: {
		/** Finds the app's records, each with an `href`. Asked after a pause and from two
		 *  letters. */
		records?: (query: string) => readonly Found[] | Promise<readonly Found[]>;
		/** What can be done from everywhere. */
		actions?: readonly Action[];
		/** Pages the navigation does not name. The settings are found by themselves. */
		pages?: readonly NavItem[];
	} = $props();

	const kit = getKitContext();
	const shell = getShellContext();
	const uid = $props.id();

	let open = $state(false);
	let query = $state('');
	/** What the arrow keys or the pointer went to. Without it the first one is meant. */
	let chosen = $state<string | null>(null);
	let guarded = $state<Guarded>();
	/** The actions of the page behind it, as it was when this opened. */
	let here = $state.raw<readonly Found[]>([]);

	const lookup = createLookup(async (q: string) => (await records?.(q)) ?? [], { pause: 150 });

	function actionsOf(list: readonly Action[], run: (a: Action) => void, from: string): Found[] {
		return list.filter(isReady).map((a, i) => ({
			key: `${from}:${i}`,
			label: a.label,
			icon: a.icon,
			kind: kit.labels.actions(),
			keys: a.shortcut?.keys,
			onpick: () => run(a)
		}));
	}
	const pageOf = (item: NavItem, section?: NavItem): Found => ({
		key: `page:${item.path}`,
		label: item.label,
		detail: section?.label,
		icon: item.icon ?? section?.icon,
		kind: kit.labels.pages(),
		href: item.path
	});
	const everyPage = $derived.by(() => {
		const all = [...shell.groups.flatMap((g) => g.items), ...pages].flatMap((item) =>
			item.pages?.length ? item.pages.map((p) => pageOf(p, item)) : [pageOf(item)]
		);
		if (shell.settings) {
			const keyboard = shortcutsPath(shell.settings);
			all.push(
				{
					...pageOf({ label: kit.labels.settings(), icon: 'settings', path: shell.settings }),
					keys: kitKeys.settings.keys
				},
				{
					...pageOf({ label: kit.labels.shortcuts(), icon: 'keyboard', path: keyboard }),
					keys: kitKeys.shortcuts.keys
				}
			);
		}
		// The app may have named one of them itself.
		return all.filter((p, i) => all.findIndex((o) => o.key === p.key) === i);
	});

	const groups = $derived(
		ranked(
			[...here, ...actionsOf(actions, (a) => guarded?.run(a), 'app'), ...everyPage],
			lookup.hits,
			query
		)
	);
	const flat = $derived(groups.flatMap((g) => g.items));
	// By its key: records arrive late and stand above what was chosen meanwhile.
	const active = $derived(
		Math.max(
			0,
			flat.findIndex((item) => item.key === chosen)
		)
	);

	function show() {
		here = offered().flatMap((o, i) => actionsOf(o.actions(), o.run, `here${i}`));
		query = '';
		chosen = null;
		lookup.stop();
		open = true;
	}
	function type(text: string) {
		query = text;
		chosen = null;
		if (records) lookup.ask(text);
	}
	async function pick(item: Found | undefined) {
		if (!item) return;
		open = false;
		// The focus goes back to the page first, where a question may take it next.
		await tick();
		if (item.href) await goto(item.href);
		item.onpick?.();
	}
	function key(e: KeyboardEvent) {
		if (e.isComposing) return;
		if (isShortcut(e, kitKeys.searchAll)) {
			e.preventDefault();
			open = false;
			return;
		}
		const last = flat.length - 1;
		const to = {
			ArrowDown: active >= last ? 0 : active + 1,
			ArrowUp: active <= 0 ? last : active - 1,
			PageDown: Math.min(last, active + 8),
			PageUp: Math.max(0, active - 8)
		}[e.key];
		if (to !== undefined) {
			e.preventDefault();
			chosen = flat[to]?.key ?? null;
			void tick().then(() => {
				const found = document.getElementById(`${uid}-${active}`);
				if (found) scrollToElement(found, { move: 'jump' });
			});
		} else if (e.key === 'Enter') {
			e.preventDefault();
			void pick(flat[active]);
		}
	}

	onMount(() => {
		const leave = shell.registerPalette(show);
		const unbind = bindShortcut(kitKeys.searchAll, show);
		return () => (leave(), unbind());
	});
</script>

<Dialog
	{open}
	onclose={() => (open = false)}
	label={kit.labels.searchAll()}
	class="mt-[max(1rem,12svh)] mb-auto max-w-xl max-sm:mt-4"
>
	<!-- Escape closes at once, where a search field alone would empty itself first. -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="shrink-0 border-b border-border p-2"
		onkeydowncapture={(e) => {
			if (e.key !== 'Escape' || e.isComposing) return;
			e.preventDefault();
			e.stopPropagation();
			open = false;
		}}
	>
		<SearchField
			value={query}
			onsearch={type}
			label={kit.labels.searchAll()}
			placeholder={kit.labels.searchAllHint()}
			role="combobox"
			aria-expanded={flat.length > 0}
			aria-controls="{uid}-list"
			aria-activedescendant={flat.length ? `${uid}-${active}` : undefined}
			onkeydown={key}
		/>
	</div>
	<div class="min-h-0 flex-1 overflow-y-auto p-1 pb-2">
		<div id="{uid}-list" role="listbox" aria-label={kit.labels.searchAll()}>
			{#each groups as group (group.kind)}
				<div role="group" aria-label={group.kind}>
					<div
						class="px-2.5 pt-2.5 pb-1 text-xs font-medium text-muted-foreground"
						aria-hidden="true"
					>
						{group.kind}
					</div>
					{#each group.items as item (item.key)}
						{@const i = flat.indexOf(item)}
						<!-- svelte-ignore a11y_click_events_have_key_events -->
						<div
							id="{uid}-{i}"
							role="option"
							tabindex="-1"
							aria-selected={i === active}
							class="flex min-h-(--control) cursor-pointer items-center gap-2.5 rounded-sm px-2.5 text-sm
						       {i === active ? 'bg-muted' : ''}"
							onpointermove={() => (chosen = item.key)}
							onclick={() => void pick(item)}
						>
							{#if item.icon}
								<Icon icon={item.icon} class="text-muted-foreground" />
							{:else}
								<span class="size-(--icon) shrink-0"></span>
							{/if}
							<span class="max-w-[70%] shrink-0 truncate">{item.label}</span>
							{#if item.detail}
								<span class="min-w-0 flex-1 truncate text-xs text-muted-foreground">
									{item.detail}
								</span>
							{/if}
							{#if item.keys}
								<Keys keys={item.keys} class="ml-auto pl-3 text-muted-foreground max-sm:hidden" />
							{/if}
						</div>
					{/each}
				</div>
			{/each}
		</div>
		<div role="status">
			{#if lookup.state === 'searching' && records}
				<p class="flex items-center gap-2 px-2.5 py-2 text-sm text-muted-foreground">
					<Spinner />{kit.labels.searching()}
				</p>
			{:else if lookup.state === 'failed'}
				<p class="px-2.5 py-2 text-sm text-destructive">{kit.labels.searchFailed()}</p>
			{:else if !flat.length}
				<p class="px-2.5 py-6 text-center text-sm text-muted-foreground">{kit.labels.empty()}</p>
			{/if}
		</div>
	</div>
</Dialog>
<Guarded bind:this={guarded} />
