<script lang="ts">
	/**
	 * Runs an action through its guard: asks first, or offers to take it back. Every
	 * part that shows actions has one, so an app only says which. Internal.
	 *
	 * The question stays until the work is done, and says why when it failed.
	 */
	import { goto } from '$app/navigation';
	import { getKitContext } from '../context/index.js';
	import ConfirmDialog from '../dialog/ConfirmDialog.svelte';
	import { offerUndo } from '../notify/notifications.svelte.js';
	import { asKitError, causeOf } from '../state/types.js';
	import { isReady, type Action } from './types.js';

	const kit = getKitContext();

	let asked = $state.raw<{ action: Action; ask: string; because?: string } | null>(null);
	let busy = $state(false);
	let problem = $state<string>();

	export function run(action: Action): void {
		if (!isReady(action)) return;
		const { guard } = action;
		if (typeof guard === 'object' && 'ask' in guard) {
			problem = undefined;
			asked = { action, ask: guard.ask, because: guard.because };
			return;
		}
		if (action.href) void goto(action.href);
		void action.onclick?.();
		if (typeof guard === 'object') {
			offerUndo({ title: guard.undone, undo: guard.undo, done: guard.done });
		}
	}

	async function confirm() {
		if (!asked || busy) return;
		const { action } = asked;
		busy = true;
		problem = undefined;
		try {
			await action.onclick?.();
			asked = null;
		} catch (error) {
			const { text, details } = causeOf(asKitError(error), kit.labels);
			problem = text ?? details ?? kit.labels.didNotWork();
		} finally {
			busy = false;
		}
	}
</script>

<ConfirmDialog
	open={!!asked}
	title={asked?.ask ?? ''}
	description={asked?.because}
	confirmLabel={asked?.action.label ?? ''}
	destructive={asked?.action.destructive}
	{busy}
	{problem}
	onclose={() => (asked = null)}
	onconfirm={() => void confirm()}
/>
