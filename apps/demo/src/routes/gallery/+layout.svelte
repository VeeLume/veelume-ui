<script lang="ts">
	/**
	 * The gallery's frame: every page the kit has, and a switch for each axis a
	 * component has to survive.
	 *
	 * Phone and tablet widths open the page in a frame of that size, because a
	 * narrow box is not a phone: breakpoints and media queries look at the window.
	 * Inside the frame the page is alone (`?frame`), and a phone also gets the
	 * touch sizes.
	 */
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { access, Segmented, Select, setKitContext } from '@veelume/ui';
	import { framed } from '$lib/gallery/framed';
	import { groups } from '$lib/gallery/pages';
	import { seeds, view, type Width } from '$lib/gallery/view.svelte';
	import { appearance } from '$lib/stores/appearance.svelte';

	let { children }: { children: Snippet } = $props();

	// Context is scoped: this shadows the app's own for the gallery alone.
	setKitContext({
		messageLocale: () => view.language.value,
		formattingLocale: () => view.region.value
	});

	$effect(() => {
		if (framed !== 'phone') return;
		document.documentElement.dataset.density = 'touch';
	});

	const frame = $derived(
		{ full: null, tablet: { w: 820, h: 1100 }, phone: { w: 390, h: 760 } }[view.width.value]
	);
	/** Anything the framed page reads once, at its start, opens it anew. */
	const frameKey = $derived(
		[
			page.url.pathname,
			view.width.value,
			view.language.value,
			view.region.value,
			view.accent.value,
			appearance.theme,
			appearance.density,
			...Object.values(access)
		].join()
	);

	const isOpen = (path: string) =>
		page.url.pathname === `/gallery/${path}` || page.url.pathname.startsWith(`/gallery/${path}/`);
	const bleed = $derived(groups.some((g) => g.pages.some((p) => p.bleed && isOpen(p.path))));

	const same = (values: string[]) => values.map((v) => ({ value: v, label: v }));
</script>

<svelte:head>
	{#if view.css}<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html `<style>${view.css}</style>`}{/if}
</svelte:head>

{#if framed}
	<div class={bleed ? 'h-full' : 'p-(--pad)'}>{@render children()}</div>
{:else}
	<div class="flex h-full min-h-0">
		<nav
			class="flex w-52 shrink-0 flex-col gap-4 overflow-auto border-r border-border p-3"
			aria-label="Gallery"
		>
			<a
				href="/gallery"
				class="rounded-sm px-2 py-1.5 text-sm font-semibold hover:bg-muted"
				aria-current={page.url.pathname === '/gallery' ? 'page' : undefined}>Gallery</a
			>
			{#each groups as g (g.label)}
				<div class="flex flex-col gap-0.5">
					<h2 class="px-2 pb-1 text-xs font-medium text-muted-foreground">{g.label}</h2>
					{#each g.pages as p (p.path)}
						{@const current = isOpen(p.path)}
						<a
							href="/gallery/{p.path}"
							class="flex items-center gap-2 rounded-sm px-2 py-1 text-sm {current
								? 'bg-accent font-medium'
								: 'text-muted-foreground hover:bg-muted hover:text-foreground'}"
							aria-current={current ? 'page' : undefined}
						>
							<span class="flex-1">{p.label}</span>
							{#if p.lab}<span class="rounded-sm bg-secondary px-1.5 text-xs">Lab</span>{/if}
						</a>
					{/each}
				</div>
			{/each}
		</nav>

		<div class="flex min-h-0 min-w-0 flex-1 flex-col">
			<div
				class="flex shrink-0 flex-wrap items-center gap-(--gap) border-b border-border px-(--pad) py-2"
			>
				<Segmented
					options={[
						{ value: 'light', label: 'Light' },
						{ value: 'dark', label: 'Dark' },
						{ value: 'system', label: 'System' }
					]}
					value={appearance.theme}
					onchange={(v) => appearance.setTheme(v as 'light' | 'dark' | 'system')}
				/>
				<Segmented
					options={[
						{ value: 'comfortable', label: 'Comfortable' },
						{ value: 'compact', label: 'Compact' }
					]}
					value={appearance.density}
					onchange={(v) => appearance.setDensity(v as 'comfortable' | 'compact')}
				/>
				<Segmented
					options={[
						{ value: 'full', label: 'Full' },
						{ value: 'tablet', label: 'Tablet' },
						{ value: 'phone', label: 'Phone' }
					]}
					value={view.width.value}
					onchange={(v) => (view.width.value = v as Width)}
				/>
				<Segmented
					options={[
						{ value: 'en', label: 'English' },
						{ value: 'de', label: 'Deutsch' }
					]}
					value={view.language.value}
					onchange={(v) => (view.language.value = v as 'en' | 'de')}
				/>
				<Select
					label="Region"
					options={same(['de-DE', 'en-GB', 'en-US', 'fr-FR', 'ja-JP'])}
					value={view.region.value}
					onchange={(v) => (view.region.value = v as typeof view.region.value)}
				/>
				<Select
					label="Accent"
					options={same(Object.keys(seeds))}
					value={view.accent.value}
					onchange={(v) => (view.accent.value = v)}
				/>
			</div>

			{#if frame}
				<div class="grid min-h-0 flex-1 justify-center overflow-auto bg-sunk p-(--pad)">
					{#key frameKey}
						<iframe
							title="{page.url.pathname} at {frame.w} pixels"
							src="{page.url.pathname}?frame={view.width.value}"
							width={frame.w}
							height={frame.h}
							class="rounded-lg border border-border bg-background"
						></iframe>
					{/key}
				</div>
			{:else}
				<div class="min-h-0 flex-1 overflow-auto p-(--pad)">
					{@render children()}
				</div>
			{/if}
		</div>
	</div>
{/if}
