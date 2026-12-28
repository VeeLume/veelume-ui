<script lang="ts" module>
	import type { NavIcon } from './types.js';

	export type BarSlot = {
		key: string;
		label: string;
		icon?: NavIcon;
		active: boolean;
		badge?: number | null;
		disabled?: boolean;
		href?: string;
		onclick?: () => void;
	};
</script>

<script lang="ts">
	/** The bottom bar's look, whatever it switches: sections or a record's views. */
	import Icon from '../icon/Icon.svelte';
	import Bubble from './Bubble.svelte';

	let {
		slots,
		label,
		class: klass = ''
	}: { slots: readonly BarSlot[]; label: string; class?: string } = $props();

	/**
	 * A caption, but never wider than its slot: a long word ("Bestellungen", 5.8 em when
	 * lit) has to fit a fifth of a phone, at any text size. A cut-off label says less
	 * than a smaller one.
	 */
	const size = $derived(`min(var(--type-caption), ${(100 / slots.length / 6.2).toFixed(2)}vw)`);

	const slotClass = (s: BarSlot) =>
		'flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 ' +
		'transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset ' +
		'focus-visible:ring-ring ' +
		(s.active ? 'font-semibold text-foreground' : 'text-muted-foreground') +
		(s.disabled ? ' opacity-50' : '');
</script>

{#snippet body(s: BarSlot)}
	{#if s.icon}
		<!-- A grid, or an app's own icon stands on a line of text and sits lower. -->
		<span class="relative grid">
			<Icon icon={s.icon} size={24} weight={s.active ? 'fill' : 'regular'} />
			{#if s.badge}<Bubble count={s.badge} class="absolute -top-1 left-3.5" />{/if}
		</span>
	{/if}
	<span class="max-w-full truncate">{s.label}</span>
{/snippet}

<!-- The inset padding keeps the bar clear of the gesture handle on Android. -->
<nav
	data-region
	class="shrink-0 border-t border-border bg-layer {klass}"
	style="padding-bottom: env(safe-area-inset-bottom)"
	aria-label={label}
>
	<div class="flex h-15" style:font-size={size}>
		{#each slots as s (s.key)}
			{#if s.href && !s.disabled}
				<a
					href={s.href}
					class={slotClass(s)}
					aria-current={s.active ? 'page' : undefined}
					onclick={s.onclick}>{@render body(s)}</a
				>
			{:else}
				<button
					type="button"
					class={slotClass(s)}
					disabled={s.disabled}
					aria-current={s.active ? 'true' : undefined}
					onclick={s.onclick}>{@render body(s)}</button
				>
			{/if}
		{/each}
	</div>
</nav>
