<script lang="ts">
	/**
	 * The dialog half of the wizard axis, as `PickerDialog` is of the picker: `Dialog`
	 * around `Wizard`. It has one size for all steps, so that Back and Next stay under
	 * the pointer while the steps differ in length.
	 *
	 * It begins at the first step each time it opens. Escape and a press beside it call
	 * `onclose`, though not once something was typed.
	 */
	import type { Snippet } from 'svelte';
	import Dialog from '../dialog/Dialog.svelte';
	import type { WizardHeaderProps, WizardStep } from './types.js';
	import Wizard from './Wizard.svelte';

	let {
		open = false,
		onclose,
		label,
		steps,
		onfinish,
		onskip = undefined,
		finishLabel = undefined,
		busy = false,
		problem = undefined,
		header = undefined
	}: {
		open?: boolean;
		onclose: () => void;
		/** What is set up here, for a reader who does not see it. */
		label: string;
		/** These as `Wizard`'s. The caller closes once finishing worked. */
		steps: WizardStep[];
		onfinish: () => void;
		onskip?: () => void;
		finishLabel?: string;
		busy?: boolean;
		problem?: string;
		header?: Snippet<[WizardHeaderProps]>;
	} = $props();
</script>

<Dialog {open} onclose={() => !busy && onclose()} {label} class="h-[32rem] max-w-lg">
	<Wizard {steps} {onfinish} {onskip} {finishLabel} {busy} {problem} {header} />
</Dialog>
