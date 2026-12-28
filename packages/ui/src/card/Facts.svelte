<script lang="ts">
	/**
	 * What a record says about itself, a label and its value to a line. Beside each
	 * other where there is room for two columns.
	 *
	 * Only read: what can be changed is a `RecordForm`, and a figure that should
	 * stand out is a `Figure`.
	 */
	import { statusBadgeClass } from '../badge/types.js';
	import { getKitContext } from '../context/index.js';
	import { tintOf } from '../theme/tones.js';
	import Explain from '../tooltip/Explain.svelte';
	import type { Fact } from './types.js';

	let { facts, class: klass = '' }: { facts: readonly Fact[]; class?: string } = $props();

	const kit = getKitContext();
</script>

<div class="@container min-w-0 {klass}">
	<dl class="grid gap-x-8 text-sm @2xl:grid-cols-2">
		{#each facts as f (f.label)}
			<!-- The label's column holds a long German word, "Rechnungsnummer", in one piece. -->
			<div
				class="grid min-w-0 grid-cols-[minmax(min(8.5rem,50%),2fr)_3fr] items-baseline gap-3 py-1"
			>
				<dt class="wrap-break-word text-muted-foreground">{f.label}</dt>
				<dd class="min-w-0 wrap-break-word tabular-nums">
					{#if f.badge}
						{@const look = tintOf(f.badge.tone)}
						<span class="{statusBadgeClass} {look.class}" style={look.style}>{f.badge.label}</span>
					{:else if !f.value}
						<span class="text-muted-foreground">{kit.labels.notSet()}</span>
					{:else if f.explain}
						<Explain title={f.label} rows={f.explain}>{f.value}</Explain>
					{:else if f.href}
						<a
							href={f.href}
							class="rounded-sm text-primary underline-offset-2 hover:underline focus-visible:ring-2
							       focus-visible:ring-ring focus-visible:outline-none">{f.value}</a
						>
					{:else}
						<span class={f.mono ? 'font-mono text-xs' : ''}>{f.value}</span>
					{/if}
				</dd>
			</div>
		{/each}
	</dl>
</div>
