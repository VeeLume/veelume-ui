<script lang="ts" module>
	/**
	 * `primary` is the solid accent, once per page or dialog: the one step
	 * forward. Everything beside it is `secondary` (grey) or `ghost` (no fill).
	 * The accent's tint never marks a button; it means selected.
	 */
	export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
	/** `icon` is a square for a lone icon; every other button is as wide as its text. */
	export type ButtonSize = 'text' | 'icon';

	const VARIANTS: Record<ButtonVariant, string> = {
		primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
		secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary-hover',
		ghost: 'text-muted-foreground hover:bg-muted hover:text-foreground',
		destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ariaKeys, bindShortcut, type Shortcut } from '../keys/index.js';

	let {
		variant = 'primary',
		size = 'text',
		href = undefined,
		disabled = false,
		title = undefined,
		shortcut = undefined,
		onclick = undefined,
		type = 'button',
		class: klass = '',
		children
	}: {
		variant?: ButtonVariant;
		size?: ButtonSize;
		href?: string;
		disabled?: boolean;
		/** The tooltip. The name of a button that shows only an icon. */
		title?: string;
		/** Presses the button while it is on screen. The tooltip shows the keys. */
		shortcut?: Shortcut;
		onclick?: () => void;
		type?: 'button' | 'submit';
		class?: string;
		children: Snippet;
	} = $props();

	let element = $state<HTMLElement | null>(null);
	$effect(() => {
		if (!shortcut) return;
		return bindShortcut(
			shortcut,
			() => element?.click(),
			() => element
		);
	});

	const name = $derived(size === 'icon' ? title : undefined);

	const base =
		'vk-control inline-flex h-(--control) shrink-0 items-center justify-center gap-2 rounded-sm text-sm font-medium ' +
		'transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ' +
		'disabled:pointer-events-none disabled:opacity-50';

	const sizing = $derived(size === 'icon' ? 'w-(--control)' : 'vk-button px-3');
	const cls = $derived(`${base} ${VARIANTS[variant]} ${sizing} ${klass}`);
</script>

{#if href}
	<!-- An anchor when it navigates, a button when it acts. Rendering everything
	     as a button and calling goto() breaks middle-click and "open in new tab". -->
	<a
		bind:this={element}
		{href}
		class={cls}
		{onclick}
		aria-label={name}
		data-tip={title}
		aria-keyshortcuts={ariaKeys(shortcut)}
		aria-disabled={disabled || undefined}
	>
		{@render children()}
	</a>
{:else}
	<button
		bind:this={element}
		{type}
		class={cls}
		{disabled}
		{onclick}
		aria-label={name}
		data-tip={title}
		aria-keyshortcuts={ariaKeys(shortcut)}
	>
		{@render children()}
	</button>
{/if}
