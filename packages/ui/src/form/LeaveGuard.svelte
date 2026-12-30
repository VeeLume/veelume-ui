<script lang="ts">
	/**
	 * Asks before a page with unsaved changes goes away: on a link, on the
	 * browser's back, on closing the window. Every form that saves together has
	 * one beside it. Several forms share one through `joinForms`.
	 *
	 * Changing the search or a filter of the same page keeps the form, so that
	 * passes. Where another record opens through the address's query, say so with
	 * `leaves`.
	 *
	 * What closes without a navigation, a dialog or a panel, asks through `ask`:
	 *
	 *   <LeaveGuard bind:this={guard} {form} />
	 *   <Dialog onclose={() => guard?.ask(close)}>
	 */
	import { afterNavigate, beforeNavigate, goto } from '$app/navigation';
	import Button from '../actions/Button.svelte';
	import Spinner from '../actions/Spinner.svelte';
	import { getKitContext } from '../context/index.js';
	import Dialog from '../dialog/Dialog.svelte';
	import { takesBack } from '../popup/back.js';
	import type { Saveable } from './together.js';

	let {
		form,
		leaves = (to, from) => to.pathname !== from.pathname
	}: {
		form: Saveable;
		/** Whether going there takes this form away. */
		leaves?: (to: URL, from: URL) => boolean;
	} = $props();

	const kit = getKitContext();

	let next = $state.raw<(() => void) | null>(null);
	/** The way was agreed to, so the navigation it starts is not asked about. */
	let agreed = false;

	/** Goes on at once when nothing is open, and after the answer otherwise. */
	export function ask(then: () => void): void {
		if (form.dirty) next = then;
		else then();
	}

	beforeNavigate((nav) => {
		if (agreed || !form.dirty) return;
		// It only closes a dialog or a list in front of the form.
		if (takesBack(nav)) return;
		// The window closes or another site opens: only the browser may ask there.
		if (nav.willUnload) return nav.cancel();
		const { to, from } = nav;
		if (!to || !from || !leaves(to.url, from.url)) return;
		nav.cancel();
		const back = nav.type === 'popstate' ? nav.delta : undefined;
		next = () => {
			agreed = true;
			if (back) history.go(back);
			else void goto(to.url);
		};
	});
	afterNavigate(() => {
		agreed = false;
	});

	function go() {
		const then = next;
		next = null;
		then?.();
	}
	async function save() {
		// Refused: the form is still there and says why.
		if (await form.submit()) go();
		else next = null;
	}
</script>

<Dialog
	open={!!next}
	onclose={() => (next = null)}
	title={kit.labels.unsavedChanges({ count: form.count })}
>
	<!-- Three answers do not fit a phone's row, so there they stand below each other,
	     what most want on top. -->
	<div class="flex justify-end gap-2 p-(--pad) max-sm:flex-col-reverse">
		<Button variant="ghost" class="sm:mr-auto sm:-ml-3" onclick={() => (next = null)}
			>{kit.labels.keepEditing()}</Button
		>
		<Button
			variant="secondary"
			disabled={form.saving}
			onclick={() => {
				form.reset();
				go();
			}}>{kit.labels.discard()}</Button
		>
		<Button disabled={form.saving || form.undecided.length > 0} onclick={() => void save()}>
			{#if form.saving}<Spinner />{/if}{kit.labels.save()}
		</Button>
	</div>
</Dialog>
