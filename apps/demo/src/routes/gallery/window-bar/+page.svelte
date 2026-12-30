<script lang="ts">
	import {
		Figure,
		Figures,
		Notify,
		Page,
		PageBody,
		PageHeader,
		Shell,
		type WindowControls
	} from '@veelume/ui';
	import { framed } from '$lib/gallery/framed';
	import { groups, settings } from '$lib/gallery/workshop';

	let maximized = $state(false);
	let last = $state('Nothing yet');
	const controls: WindowControls = {
		get maximized() {
			return maximized;
		},
		minimize: () => (last = 'Minimize'),
		toggleMaximize: () => {
			maximized = !maximized;
			last = maximized ? 'Maximize' : 'Restore';
		},
		close: () => (last = 'Close')
	};
</script>

<!-- The whole window is its own, so it is cut to the gallery's area here. -->
<div class={framed ? 'h-full' : 'h-full overflow-hidden rounded-lg border border-border'}>
	<Shell.Root {groups} settings={settings.path} activePath={groups[0].items[1].path} class="h-full">
		{#snippet bar()}
			<Shell.WindowBar name="Workshop" {controls}>
				{#snippet mark()}<span class="size-5 shrink-0 rounded-sm bg-primary"></span>{/snippet}
				<Notify.Bell onclick={() => (last = 'Bell')} />
			</Shell.WindowBar>
		{/snippet}
		<Shell.Rail>
			{#snippet footer()}<Shell.SettingsFooter />{/snippet}
		</Shell.Rail>
		<Shell.Content>
			<Page>
				<PageHeader title="Orders" />
				<PageBody>
					<Figures>
						<Figure label="Last button" value={last} />
						<Figure label="Window" value={maximized ? 'Maximized' : 'Restored'} />
					</Figures>
				</PageBody>
			</Page>
		</Shell.Content>
	</Shell.Root>
</div>
