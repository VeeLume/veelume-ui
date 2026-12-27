<script lang="ts">
	/**
	 * The question before something that cannot be taken back. The title asks about
	 * the thing by name, the buttons say what they do, and never OK or Yes.
	 *
	 * An action asks through its `guard`, so this is for a question that no action
	 * asks. Cancel comes FIRST, so the focus starts on the safe choice: Enter on a
	 * freshly opened question must never destroy anything.
	 */
	import Dialog from './Dialog.svelte';

	let {
		open = false,
		onclose,
		onconfirm,
		title,
		description = undefined,
		confirmLabel,
		cancelLabel = undefined,
		destructive = false,
		busy = false,
		problem = undefined
	}: {
		open?: boolean;
		/** Closes without confirming: Escape, a press beside it, and Cancel. */
		onclose: () => void;
		/** The caller closes, or navigates: it may fail, and a question that is
		 *  gone has nowhere to say so. */
		onconfirm: () => void;
		/** "Delete the draft for Dune?" */
		title: string;
		/** What will happen, not the title again. */
		description?: string;
		/** A verb, as in the title: "Delete". */
		confirmLabel: string;
		cancelLabel?: string;
		destructive?: boolean;
		/** It is being done. */
		busy?: boolean;
		/** Why it did not work. */
		problem?: string;
	} = $props();
</script>

<Dialog
	{open}
	{onclose}
	{title}
	{cancelLabel}
	{problem}
	action={{ label: confirmLabel, onclick: onconfirm, destructive, busy }}
	children={description ? words : undefined}
/>

{#snippet words()}
	<p class="text-muted-foreground">{description}</p>
{/snippet}
