<script lang="ts">
	import {
		Card,
		Field,
		FileDrop,
		NothingYet,
		Progress,
		Section,
		ShortList,
		getKitContext
	} from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';

	const kit = getKitContext();
	type Added = { id: string; name: string; size: number; done: number };

	const rowsOf = (all: Added[]) =>
		all.map((x) => ({ key: x.id, title: x.name, trailing: kit.format.bytes(x.size) }));
	const added = (files: File[]) =>
		files.map((x) => ({ id: crypto.randomUUID(), name: x.name, size: x.size, done: 100 }));

	let few = $state<Added[]>([]);
	let one = $state<Added[]>([]);
	let plans = $state<Added[]>([
		{ id: 'a', name: 'Hall table, side view.pdf', size: 1_440_000, done: 100 },
		{ id: 'b', name: 'Hall table, joints.pdf', size: 482_000, done: 100 }
	]);
	let photos = $state<Added[]>([]);
	let drop = $state<FileDrop>();
	const take = (into: Added[], files: File[]) => [...into, ...added(files)];
</script>

<div class="grid max-w-3xl gap-6">
	<div>
		<h1 class="text-base font-semibold">Files</h1>
		<p class="mt-1 text-sm text-muted-foreground">
			Dropped or picked. Drag a file into this window and every place that takes it shows itself.
			Let go beside them and nothing happens, where the browser alone would leave the app and open
			it. Nothing here is stored or sent.
		</p>
	</div>

	<Case
		title="The box"
		note="Says what fits. Bring something else, such as a folder or a program, and it is refused with the reason while the rest is taken. On a touch screen it only speaks of picking."
	>
		<div class="grid gap-3">
			<FileDrop
				accept=".pdf,.docx,image/*"
				most={5_000_000}
				onfiles={(files) => (few = take(few, files))}
			/>
			{#if few.length}<Card title="Taken" flush><ShortList rows={rowsOf(few)} /></Card>{/if}
		</div>
	</Case>

	<Case title="One file" note="A second one is refused by name, not quietly left out.">
		<div class="grid gap-3">
			<FileDrop multiple={false} onfiles={(files) => (one = added(files))} />
			{#if one.length}<Card title="Taken" flush><ShortList rows={rowsOf(one)} /></Card>{/if}
		</div>
	</Case>

	<Case
		title="A whole part of the page"
		note="There is a button and no box, since the list is what one came for. A file dropped anywhere on it is taken."
		frame={false}
	>
		<div class="overflow-hidden rounded-lg border border-border bg-card">
			<FileDrop bind:this={drop} accept=".pdf" onfiles={(files) => (plans = take(plans, files))}>
				<Section
					flush
					title="Plans"
					action={{ label: 'Add a file', icon: 'upload', onclick: () => drop?.pick() }}
				>
					<ShortList rows={rowsOf(plans)} limit={20} />
				</Section>
			</FileDrop>
		</div>
	</Case>

	<Case
		title="While there is nothing yet"
		note="The box stands under the words, and goes with the first file."
		frame={false}
	>
		<div class="overflow-hidden rounded-lg border border-border bg-card">
			<FileDrop
				accept="image/*"
				box={!photos.length}
				onfiles={(files) => (photos = take(photos, files))}
			>
				{#if photos.length}
					<Section flush title="Photos"><ShortList rows={rowsOf(photos)} /></Section>
				{:else}
					<NothingYet title="No photos yet" note="Of the finished piece, from all sides." />
				{/if}
			</FileDrop>
		</div>
	</Case>

	<Case title="On their way" note="The app sends them, so it shows how far they are.">
		<div class="grid gap-3">
			<Progress label="Hall table, side view.pdf" value={64} />
			<Progress label="Photo of the workshop.jpg" value={12} />
		</div>
	</Case>

	<Case title="In a form" note="With a label, a hint or what is wrong, like any other field.">
		<div class="grid gap-4 sm:grid-cols-2">
			<Field label="Signed contract" hint="The page with both signatures is enough.">
				<FileDrop multiple={false} accept=".pdf" onfiles={() => {}} />
			</Field>
			<Field label="Photo of the damage" error="Add at least one photo">
				<FileDrop accept="image/*" onfiles={() => {}} />
			</Field>
		</div>
	</Case>

	<Case title="Disabled">
		<FileDrop disabled accept=".pdf" onfiles={() => {}} />
	</Case>
</div>
