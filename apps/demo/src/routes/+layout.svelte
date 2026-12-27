<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { Loading, Notify, OfflineStrip, Shell, notifications, setKitContext } from '@veelume/ui';
	import { framed } from '$lib/gallery/framed';
	import { getLocale } from '$lib/i18n';
	import { findRecords } from '$lib/find';
	import '$lib/keys';
	import { nav, notificationsItem, settingsItem } from '$lib/nav.svelte';
	import { appearance } from '$lib/stores/appearance.svelte';
	import { settings } from '$lib/stores/settings.svelte';
	import { updater } from '$lib/stores/updater.svelte';
	import UpdateBanner from '$lib/components/UpdateBanner.svelte';

	let { children } = $props();

	let notifOpen = $state(false);

	/**
	 * The kit's only channel into app state. Two locales on purpose:
	 *
	 *   messageLocale     follows Paraglide
	 *   formattingLocale  pinned to de-DE
	 *
	 * The pin is the demo's whole point on this axis — an English UI with German
	 * formatting (24h clock, `1.234,56`, Monday week-start) is a state that can
	 * only exist if the two are independent settings. If they ever fuse, this
	 * screen breaks visibly instead of silently.
	 */
	setKitContext({
		messageLocale: () => getLocale(),
		formattingLocale: () => 'de-DE'
	});

	onMount(async () => {
		// Apply the saved density / colour scheme before anything else renders.
		appearance.init();
		await settings.init();
		// Fire-and-forget: populates the updater store, which drives the banner.
		updater.check();
	});
</script>

{#if settings.loading}
	<div class="flex h-svh items-center justify-center">
		<Loading />
	</div>
{:else if framed}
	<!-- A gallery page alone, in the frame that shows it at phone width. -->
	<div class="h-svh overflow-auto">{@render children()}</div>
{:else if page.url.pathname.startsWith('/workshop')}
	<!-- The example app has a frame of its own. -->
	{@render children()}
{:else}
	<!-- Composed from parts rather than <AppShell> to exercise the composable
	     surface: same arrangement, but each part is slotted in by the app, and
	     omitting the bottom snippet would be rail-only — no strategy flag. -->
	<Shell.Root groups={nav.groups}>
		<Shell.Rail>
			<!-- The brand row: wordmark leading, bell trailing — the donors'
			     arrangement (Starlume's `.brand`), now a deliberate placement
			     instead of an afterthought above the footer. The bell is here
			     because the demo HAS background work to announce (write
			     failures notify); stibu-shaped apps mount no bell at all —
			     presence tracks background work, not app size. At bar widths
			     the rail (and bell) is gone; the More slot carries unread. -->
			{#snippet header()}
				<Shell.Brand name="Veelume UI">
					<Notify.Bell onclick={() => (notifOpen = !notifOpen)} />
					<Notify.Center
						open={notifOpen}
						onclose={() => (notifOpen = false)}
						side="right"
						align="start"
					/>
				</Shell.Brand>
			{/snippet}
			<!-- The demo has no accounts, so the no-account default footer.
			     AccountFooter is exercised in /gallery/shell-footer. -->
			{#snippet footer({ showLabels })}
				<Shell.SettingsFooter />
			{/snippet}
		</Shell.Rail>

		<Shell.Content>
			{#snippet banner()}
				<OfflineStrip />
				<UpdateBanner />
			{/snippet}
			{#snippet bottom()}
				<!-- No items: the kit's default split, with Home in the centre.
				     The rail's bell and settings are gone at this width, so both
				     are behind More, which then carries the unread count. -->
				<Shell.BottomBar more={[notificationsItem, settingsItem]} />
			{/snippet}

			{@render children()}
		</Shell.Content>

		<Shell.Palette records={findRecords} pages={[notificationsItem]} />
	</Shell.Root>

	<!-- Once, at the root: the transient surface of the notification funnel. -->
	<Notify.Toasts />
{/if}
