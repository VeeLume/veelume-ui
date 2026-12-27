<script lang="ts">
	import { contrast, roles, type Hue, type Roles, type Scheme, type Seed } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';
	import Page from '$lib/gallery/Page.svelte';
	import { seeds, view } from '$lib/gallery/view.svelte';

	/** The one the app ships, as its theme.css was generated. */
	const own: Seed = {
		neutral: { hue: 255, chroma: 0.008 },
		accent: '#2563eb',
		accentDark: '#7ea6ff'
	};
	const seed = $derived(seeds[view.accent.value] ?? own);
	const both = $derived((['light', 'dark'] as const).map((s) => [s, roles(seed, s)] as const));

	const surfaces = ['sunk', 'ground', 'layer', 'raised', 'overlay', 'hover', 'accentTint'] as const;
	const texts = ['text', 'muted', 'link', 'faint'] as const;
	const statuses = ['good', 'warn', 'bad', 'info'] as const;
	const extra = $derived(
		(['light', 'dark'] as const).map(
			(s) => [s, roles({ ...seed, extra: { beta: 300, field: 130 } }, s).extra] as const
		)
	);
	const ratio = (r: Roles, a: string, b: string) => contrast(a, b).toFixed(1);
</script>

{#snippet hues(all: [string, Hue][], scheme: Scheme, r: Roles)}
	<div class="{scheme} grid gap-2 rounded-lg border p-3" style:background={r.ground}>
		{#each all as [name, h] (name)}
			<div class="grid grid-cols-3 gap-2 text-xs">
				<span class="rounded-sm px-2 py-1.5" style:background={h.solid} style:color={h.onSolid}
					>{name}, solid</span
				>
				<span class="rounded-sm px-2 py-1.5" style:background={h.tint} style:color={h.text}
					>{name}, tint</span
				>
				<span class="px-2 py-1.5" style:color={h.text}>{name}, text</span>
			</div>
		{/each}
	</div>
{/snippet}

<Page
	title="Colour"
	intro="An app gives a neutral and one accent. The kit works out every other colour for light and dark, and moves each until it reads on every surface it can sit on."
>
	<Case
		title="Surfaces and the text on them"
		note="Each row is one surface. The figure is the contrast: text needs 7, muted text and links 4.5, faint text 3 on the first few surfaces only."
		frame={false}
	>
		<div class="grid gap-3 md:grid-cols-2">
			{#each both as [scheme, r] (scheme)}
				<div class="{scheme} overflow-hidden rounded-lg border">
					{#each surfaces as s (s)}
						<div class="flex items-center gap-3 px-3 py-2 text-xs" style:background={r[s]}>
							<span class="w-20" style:color={r.text}>{s}</span>
							{#each texts as t (t)}
								<span class="flex-1" style:color={r[t]}>{t} {ratio(r, r[t], r[s])}</span>
							{/each}
						</div>
					{/each}
				</div>
			{/each}
		</div>
	</Case>

	<Case
		title="Accent, fields and focus"
		note="The accent keeps its exact value while a label reads on it. A field in light is white with an outline that alone shows it; in dark it is filled."
		frame={false}
	>
		<div class="grid gap-3 md:grid-cols-2">
			{#each both as [scheme, r] (scheme)}
				<div
					class="{scheme} flex flex-wrap items-center gap-3 rounded-lg border p-3 text-sm"
					style:background={r.raised}
				>
					<span class="rounded-sm px-3 py-1.5" style:background={r.accent} style:color={r.onAccent}
						>{r.accent}</span
					>
					<span class="rounded-sm px-3 py-1.5" style:background={r.control} style:color={r.text}
						>Grey</span
					>
					<span class="rounded-sm px-3 py-1.5" style:background={r.accentTint} style:color={r.text}
						>Selected</span
					>
					<span
						class="rounded-md border px-3 py-1.5"
						style:background={r.field}
						style:border-color={r.fieldBorder}
						style:color={r.faint}>Field</span
					>
					<span
						class="rounded-sm px-3 py-1.5"
						style:box-shadow="0 0 0 2px {r.focus}"
						style:color={r.text}>Focus</span
					>
				</div>
			{/each}
		</div>
	</Case>

	<Case
		title="Status"
		note="The kit's own, the same whatever the accent. Amber stays amber behind its dark label and turns darker only as text."
		frame={false}
	>
		<div class="grid gap-3 md:grid-cols-2">
			{#each both as [scheme, r] (scheme)}
				{@render hues(
					statuses.map((s) => [s, r[s]]),
					scheme,
					r
				)}
			{/each}
		</div>
	</Case>

	<Case
		title="Colours an app names itself"
		note="It gives a name and a hue, here beta at 300 and field at 130 degrees."
		frame={false}
	>
		<div class="grid gap-3 md:grid-cols-2">
			{#each extra as [scheme, all], i (scheme)}
				{@render hues(Object.entries(all), scheme, both[i][1])}
			{/each}
		</div>
	</Case>
</Page>
