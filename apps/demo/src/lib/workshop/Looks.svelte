<script lang="ts">
	/** Theme and density of this device, in the settings and at the first start. */
	import { Segmented, Settings } from '@veelume/ui';
	import { appearance, type Density, type Theme } from '$lib/stores/appearance.svelte';
</script>

<Settings.Section>
	<Settings.Row label="Theme" hint="System follows this device.">
		<Segmented
			label="Theme"
			options={[
				{ value: 'light', label: 'Light' },
				{ value: 'dark', label: 'Dark' },
				{ value: 'system', label: 'System' }
			]}
			value={appearance.theme}
			onchange={(v) => appearance.setTheme(v as Theme)}
		/>
	</Settings.Row>
	<Settings.Row label="Density" hint="Compact shows more at once.">
		<Segmented
			label="Density"
			options={[
				{ value: 'comfortable', label: 'Comfortable' },
				{ value: 'compact', label: 'Compact' }
			]}
			value={appearance.density}
			onchange={(v) => appearance.setDensity(v as Density)}
		/>
	</Settings.Row>
</Settings.Section>
