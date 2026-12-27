<script lang="ts">
	/**
	 * Every shortcut there is, by where it works. Made from what the kit and the app
	 * declared (`defineShortcuts`), so no app writes this page and none is forgotten
	 * on it. `Settings.Root` adds it to the settings by itself.
	 */
	import { getKitContext } from '../context/index.js';
	import { allShortcuts } from '../keys/index.js';
	import Keys from '../keys/Keys.svelte';
	import Page from './Page.svelte';
	import Row from './Row.svelte';
	import Section from './Section.svelte';

	const kit = getKitContext();

	type Place = { name: string; lines: { label: string; keys: string[]; words?: string }[] };

	const places = $derived.by((): Place[] => {
		const l = kit.labels;
		const all: Place[] = [{ name: l.everywhere(), lines: [] }];
		for (const s of allShortcuts()) {
			const name = s.where?.(l) ?? l.everywhere();
			let place = all.find((p) => p.name === name);
			if (!place) all.push((place = { name, lines: [] }));
			place.lines.push({ label: s.label(l), keys: [s.keys] });
		}
		all.push({
			name: l.inLists(),
			lines: [
				{ label: l.keyRows(), keys: ['ArrowUp', 'ArrowDown'] },
				{ label: l.keyEnds(), keys: ['Home', 'End'] },
				{ label: l.keyLetters(), keys: [], words: l.keyLettersKey() },
				{ label: l.keyOpen(), keys: ['Enter'] },
				{ label: l.keyMenu(), keys: ['ContextMenu', 'Shift+F10'] },
				{ label: l.keyUnder(), keys: ['ArrowRight', 'ArrowLeft'] },
				{ label: l.keyMove(), keys: ['Alt+ArrowUp', 'Alt+ArrowDown'] },
				{ label: l.keyEdit(), keys: ['F2'] }
			]
		});
		return all;
	});
</script>

<Page title={kit.labels.shortcuts()}>
	{#each places as place (place.name)}
		<Section title={place.name}>
			{#each place.lines as line (line.label)}
				<Row label={line.label}>
					<span class="flex flex-wrap justify-end gap-3 text-sm">
						{line.words}
						{#each line.keys as keys (keys)}<Keys {keys} caps />{/each}
					</span>
				</Row>
			{/each}
		</Section>
	{/each}
</Page>
