<script lang="ts">
	/**
	 * What a person needs from every app, as one section for the app's settings. It
	 * takes nothing: the choices are the kit's (`access`), are kept on this device and
	 * work at once.
	 */
	import { access } from '../access/index.svelte.js';
	import { getKitContext } from '../context/index.js';
	import Segmented from '../form/Segmented.svelte';
	import Switch from '../form/Switch.svelte';
	import Icon from '../icon/Icon.svelte';
	import Row from './Row.svelte';
	import Section from './Section.svelte';

	const { labels } = $derived(getKitContext());
</script>

<Section title={labels.accessibility()}>
	<Row label={labels.contrast()} hint={labels.followsDevice()}>
		<Segmented
			label={labels.contrast()}
			options={[
				{ value: 'system', label: labels.asDevice() },
				{ value: 'normal', label: labels.contrastNormal() },
				{ value: 'more', label: labels.contrastMore() }
			]}
			value={access.contrast}
			onchange={(v) => (access.contrast = v as typeof access.contrast)}
		/>
	</Row>
	<Row label={labels.statusColours()} hint={labels.statusColoursHint()}>
		<!-- The two as they are now: nothing else on this page may show them. -->
		<span class="mr-3 flex gap-1">
			<Icon icon="success" weight="fill" class="text-success" />
			<Icon icon="failed" weight="fill" class="text-destructive" />
		</span>
		<Segmented
			label={labels.statusColours()}
			options={[
				{ value: 'green-red', label: labels.greenRed() },
				{ value: 'blue-orange', label: labels.blueOrange() }
			]}
			value={access.status}
			onchange={(v) => (access.status = v as typeof access.status)}
		/>
	</Row>
	<Row label={labels.textSize()}>
		<Segmented
			label={labels.textSize()}
			options={[
				{ value: 'normal', label: labels.textNormal() },
				{ value: 'large', label: labels.textLarge() },
				{ value: 'larger', label: labels.textLarger() }
			]}
			value={access.text}
			onchange={(v) => (access.text = v as typeof access.text)}
		/>
	</Row>
	<Row label={labels.motion()} hint={labels.followsDevice()}>
		<Segmented
			label={labels.motion()}
			options={[
				{ value: 'system', label: labels.asDevice() },
				{ value: 'less', label: labels.motionLess() }
			]}
			value={access.motion}
			onchange={(v) => (access.motion = v as typeof access.motion)}
		/>
	</Row>
	<Row label={labels.keepMessages()} hint={labels.keepMessagesHint()}>
		<Switch
			label={labels.keepMessages()}
			checked={access.messages === 'stay'}
			onchange={(on) => (access.messages = on ? 'stay' : 'timed')}
		/>
	</Row>
</Section>
