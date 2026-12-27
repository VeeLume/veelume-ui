<script lang="ts">
	/** Notices: about something on the page, or about the whole app. */
	import { Button, Notice, OfflineStrip, Strip, connection, getKitContext } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';

	const kit = getKitContext();
	const nothing = () => {};
	let tip = $state(true);

	// The pretended lost connection must not outlive this page.
	$effect(() => () => connection.set(null));
</script>

<Page
	title="Notices"
	intro="A notice stays as long as what it says is true. It stands above what it is about, and what is true for the whole app is a strip across the top. The answer to something just done is a toast instead."
>
	<Case title="In a page, in four tones" frame={false}>
		<div class="grid gap-3">
			<Notice>Prices are without tax.</Notice>
			<Notice tone="success">The order is complete and can be sent.</Notice>
			<Notice tone="warning" title="The price goes up on Friday">
				Elm Timber raises oak boards by 8 percent. Orders placed before that keep the old price.
			</Notice>
			<Notice
				tone="destructive"
				title="The order was not saved"
				actions={[
					{ label: 'Try again', icon: 'refresh', onclick: nothing },
					{ label: 'Copy the text', onclick: nothing }
				]}
			>
				The server did not answer. What you typed is still here.
			</Notice>
		</div>
	</Case>

	<Case title="One the reader may put away" frame={false}>
		{#if tip}
			<Notice onclose={() => (tip = false)}>
				Suppliers can be compared: pick two and press Compare.
			</Notice>
		{:else}
			<Button variant="secondary" onclick={() => (tip = true)}>Show it again</Button>
		{/if}
	</Case>

	<Case
		title="Across the top of the app"
		note="One line. The test system cannot be put away, an update can."
		frame={false}
	>
		<div class="overflow-hidden rounded-lg border border-border">
			<Strip tone="warning">This is the test system. Nothing you do here is real.</Strip>
			<Strip action={{ label: 'Install and restart', onclick: nothing }} onclose={nothing}>
				Version 2.4 is available.
			</Strip>
			<Strip tone="destructive" action={{ label: 'Sign in', onclick: nothing }}>
				You have been signed out. Changes are kept here until you are back.
			</Strip>
		</div>
	</Case>

	<Case
		title="No connection"
		note="Comes and goes by itself, here and across the top of this app. What needs the connection is off and says why when pointed at."
		frame={false}
	>
		<div class="mb-3 flex flex-wrap gap-2">
			{#if connection.online}
				<Button variant="secondary" onclick={() => connection.set(false)}
					>Lose the connection</Button
				>
			{:else}
				<Button variant="secondary" onclick={() => connection.set(null)}>Connect again</Button>
			{/if}
			<Button
				disabled={!connection.online}
				title={connection.online ? undefined : kit.labels.needsConnection()}>Send the order</Button
			>
		</div>
		<div class="overflow-hidden rounded-lg border border-border empty:hidden"><OfflineStrip /></div>
	</Case>
</Page>
