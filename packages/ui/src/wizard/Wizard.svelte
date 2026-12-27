<script lang="ts">
	/**
	 * The step frame: header, body, footer — nothing about where it lives.
	 *
	 * Two donors built this and disagreed on exactly one thing: who supplies
	 * the steps. Hearth hardcoded them; Starlume derives them from a module
	 * registry, so toggling a module adds and removes its steps live. That is
	 * the named variation, and it costs the design NOTHING to absorb —
	 * `steps` is a reactive prop, so a consumer passes a `$derived` array and
	 * the wizard follows. There is no registry concept in here.
	 *
	 * ⚑ It does NOT own an overlay. That is the Picker/PickerDialog split
	 * again: Starlume runs this full-screen, another app puts it in `Dialog`,
	 * and because there is only one wizard the two hosts cannot drift. A
	 * `modal` prop would be a second arrangement to keep in sync.
	 *
	 * Composable by omission: no `onskip` → no skip button.
	 *
	 * `header` replaces the Bar for a host whose step heading is a page
	 * heading, not a dialog title — Starlume's full-window onboarding (h1 +
	 * lead line) and its What's-new guide (the pages as tabs). Body and
	 * footer stay the kit's, so Back/Next/Finish and the gate cannot drift
	 * between hosts. The snippet gets the skip action so it decides where
	 * Skip goes; it is undefined when no `onskip` was passed.
	 */
	import type { Snippet } from 'svelte';
	import { getKitContext } from '../context/index.js';
	import Bar from '../actions/Bar.svelte';
	import Button from '../actions/Button.svelte';
	import Notice from '../state/Notice.svelte';
	import { moveBox, type Scroller } from '../scroll/index.js';
	import type { WizardHeaderProps, WizardStep } from './types.js';

	let {
		steps,
		index = $bindable(0),
		onfinish,
		onskip = undefined,
		finishLabel = undefined,
		busy = false,
		problem = undefined,
		header = undefined,
		scroll = undefined,
		class: klass = ''
	}: {
		/** Reactive: a `$derived` list may grow or shrink between renders. */
		steps: WizardStep[];
		/** Bindable so a host can deep-link a step or reset on reopen. */
		index?: number;
		/** The last step's forward action. May be async — pass `busy` while it
		 *  runs; the wizard does not close itself, because finishing can fail
		 *  (the ConfirmDialog rule). */
		onfinish: () => void;
		/** Complete without finishing. Omit and no skip button renders. */
		onskip?: () => void;
		/** Defaults to the bag's Finish. */
		finishLabel?: string;
		/** Disables both footer actions while the finish runs. */
		busy?: boolean;
		/** Why finishing did not work. It stands on the last step, where Finish is. */
		problem?: string;
		/** Replaces the default header Bar. */
		header?: Snippet<[WizardHeaderProps]>;
		/** To move it from outside: `createScroller()`. */
		scroll?: Scroller;
		class?: string;
	} = $props();

	const kit = getKitContext();

	/**
	 * Clamped rather than assumed valid: the step list is reactive, so
	 * deselecting a module can delete the step you are standing on. Landing on
	 * the new last step beats rendering `undefined`.
	 */
	const safeIndex = $derived(Math.min(index, Math.max(0, steps.length - 1)));
	const current = $derived(steps[safeIndex]);
	// Every step begins at its top, however far down the one before it was read, and
	// has the focus: a reader hears its title, and Tab goes on to its first field.
	let body = $state<HTMLElement | null>(null);
	// svelte-ignore state_referenced_locally
	let before = safeIndex;
	$effect(() => {
		const now = safeIndex;
		if (!body || now === before) return;
		before = now;
		moveBox(body, () => ({ top: 0 }));
		body.focus({ preventScroll: true });
	});
	const atEnd = $derived(safeIndex >= steps.length - 1);

	/** Absent gate = passable. No per-step bookkeeping to reset, and a step
	 *  spliced in beside a gated one cannot inherit its neighbour's state. */
	const canContinue = $derived(current?.canContinue?.() ?? true);

	function go(to: number) {
		index = Math.max(0, Math.min(to, steps.length - 1));
	}
</script>

{#if current}
	<div class="flex min-h-0 flex-1 flex-col {klass}">
		{#if header}
			{@render header({ step: current, index: safeIndex, total: steps.length, skip: onskip, busy })}
		{:else}
			<!-- Same Bar as every other header in the kit, so a wizard hosted in a
		     dialog matches the surfaces behind it. -->
			<Bar>
				<h2 class="min-w-0 flex-1 truncate text-sm font-semibold">{current.title}</h2>
				{#if current.tag}
					<span class="shrink-0 rounded-sm bg-muted px-2 py-0.5 text-xs text-muted-foreground">
						{current.tag}
					</span>
				{/if}
				{#if onskip}
					<Button variant="ghost" onclick={onskip} disabled={busy}>
						{kit.labels.skip()}
					</Button>
				{/if}
			</Bar>
		{/if}

		<div
			bind:this={body}
			class="min-h-0 flex-1 overflow-auto p-(--pad) outline-none"
			role="group"
			aria-label={current.title}
			tabindex="-1"
			data-first
			{@attach scroll?.connect}
		>
			{#if problem && atEnd}
				<Notice tone="destructive" class="mb-4">{problem}</Notice>
			{/if}
			{#if current.note}<p class="mb-4 text-sm text-muted-foreground">{current.note}</p>{/if}
			<div>{@render current.step()}</div>
		</div>

		<footer
			class="vk-bar flex h-(--bar) shrink-0 items-center gap-2 border-t border-border px-(--pad)"
		>
			<!-- Progress as text, not a bar: the count is exact and a reactive
			     list makes a percentage a moving target — "2 of 5" that becomes
			     "2 of 7" is honest, a bar that jumps backwards is not. -->
			<span class="text-xs text-muted-foreground tabular-nums">
				{kit.labels.stepCount({ step: safeIndex + 1, total: steps.length })}
			</span>
			<div class="ml-auto flex items-center gap-2">
				<!-- Back is always free — it never validates. Only forward can be
				     gated, so a user can never be trapped on a step. -->
				<Button
					variant="secondary"
					onclick={() => go(safeIndex - 1)}
					disabled={safeIndex === 0 || busy}
				>
					{kit.labels.back()}
				</Button>
				{#if atEnd}
					<Button variant="primary" onclick={onfinish} disabled={!canContinue || busy}>
						{finishLabel ?? kit.labels.finish()}
					</Button>
				{:else}
					<Button
						variant="primary"
						onclick={() => go(safeIndex + 1)}
						disabled={!canContinue || busy}
					>
						{kit.labels.next()}
					</Button>
				{/if}
			</div>
		</footer>
	</div>
{/if}
