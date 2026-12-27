<script lang="ts">
	import { groups, owed } from '$lib/gallery/pages';

	const shown = groups.flatMap((g) => g.pages.flatMap((p) => p.parts)).length;
</script>

<div class="grid max-w-3xl gap-6">
	<div>
		<h1 class="text-base font-semibold">Gallery</h1>
		<p class="mt-1 text-sm text-muted-foreground">
			Every component of the kit in each of its states. The switches above are what a component has
			to survive: both schemes, both sizes, a phone, two languages, other regions and other accents.
		</p>
	</div>

	{#each groups as g (g.label)}
		<section>
			<h2 class="mb-2 text-sm font-semibold">{g.label}</h2>
			<div class="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
				{#each g.pages as p (p.path)}
					<a
						href="/gallery/{p.path}"
						class="flex min-h-(--row) items-center gap-4 px-(--pad) py-1.5 text-sm hover:bg-muted"
					>
						<span class="w-44 shrink-0 font-medium">{p.label}</span>
						<span class="min-w-0 text-xs text-muted-foreground">{p.parts.join(', ')}</span>
					</a>
				{/each}
			</div>
		</section>
	{/each}

	<section>
		<h2 class="mb-1 text-sm font-semibold">Without a page</h2>
		<p class="text-sm text-muted-foreground">
			{shown} components are shown and {owed.length} are not yet: {owed.join(', ')}.
		</p>
	</section>
</div>
