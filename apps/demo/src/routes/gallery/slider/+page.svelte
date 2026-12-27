<script lang="ts">
	import { Slider } from '@veelume/ui/lab';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';

	let light = $state(2);
	let zoom = $state(100);
	let cut = $state(0.5);
	let width = $state(120);
	let settled = $state(120);
	let warmth = $state(1);
	let balance = $state(-10);
	const warmths = ['Cold', 'Neutral', 'Warm'];
</script>

<Page
	title="Slider"
	intro="For a value that is found by trying and seen at once: how bright, how far, how much. What has to be exact is typed, in a number field."
>
	<Case title="A value and its ends" note="The number has as many decimals as a step.">
		<div class="grid max-w-sm gap-4">
			<Slider label="Light" value={light} max={10} step={0.05} onchange={(v) => (light = v)} />
			<Slider label="Cut at" value={cut} step={0.005} onchange={(v) => (cut = v)} />
			<Slider
				label="Balance"
				value={balance}
				min={-50}
				max={50}
				step={1}
				onchange={(v) => (balance = v)}
			/>
		</div>
	</Case>
	<Case title="With a unit, or in words">
		<div class="grid max-w-sm gap-4">
			<Slider
				label="Zoom"
				value={zoom}
				min={25}
				max={400}
				step={5}
				text={(v) => `${v} %`}
				onchange={(v) => (zoom = v)}
			/>
			<Slider
				label="Colour of the light"
				value={warmth}
				max={2}
				step={1}
				text={(v) => warmths[v]}
				onchange={(v) => (warmth = v)}
			/>
		</div>
	</Case>
	<Case
		title="What is slow follows when it is let go"
		note="The number follows every move, what is drawn from it only the last."
	>
		<div class="grid max-w-sm gap-4">
			<Slider
				label="Width of the board"
				value={width}
				min={40}
				max={320}
				step={10}
				text={(v) => `${v} mm`}
				onchange={(v) => (width = v)}
				onsettle={(v) => (settled = v)}
			/>
			<div class="h-6 rounded-sm bg-muted" style:width="{settled}px"></div>
		</div>
	</Case>
	<Case title="Cannot be moved, and a long name">
		<div class="grid max-w-60 gap-4">
			<Slider label="Blend, in seconds" value={0.3} max={1.5} step={0.05} disabled />
			<Slider
				label="How much of the room is reflected in what is polished"
				value={light}
				max={10}
				step={0.05}
				onchange={(v) => (light = v)}
			/>
		</div>
	</Case>
</Page>
