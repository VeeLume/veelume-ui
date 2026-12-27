<script lang="ts">
	/**
	 * The notification center as a PAGE — the bar-width answer. At rail
	 * widths the bell anchors Notify.Center beside it; at bar widths the
	 * rail (and bell) is gone, so the More page carries a Notifications
	 * entry with the unread count and it lands here, on the same
	 * Notify.List the panel renders.
	 *
	 * Same policy as the Center: arriving marks everything read.
	 */
	import {
		Button,
		Notify,
		Page,
		PageHeader,
		getKitContext,
		clearAll,
		markAllRead,
		notifications
	} from '@veelume/ui';

	const kit = getKitContext();
	$effect(() => {
		markAllRead();
	});
</script>

<Page>
	<PageHeader title="Notifications">
		{#snippet actions()}
			{#if notifications.items.length > 0}
				<Button variant="secondary" onclick={clearAll}>{kit.labels.clearAll()}</Button>
			{/if}
		{/snippet}
	</PageHeader>
	<div class="min-h-0 flex-1 overflow-auto"><Notify.List /></div>
</Page>
