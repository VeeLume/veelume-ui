<script lang="ts">
	/**
	 * An icon, by what it means or as the app's own component.
	 *
	 * Decoration unless `label` is given: beside text it would only repeat the
	 * text to a screen reader.
	 */
	import type { Icon as IconSource, IconOf } from '../theme/types.js';
	import { glyphs } from './glyphs.js';
	import { meanings, type IconWeight } from './meanings.js';

	let {
		icon,
		weight = 'regular',
		size = 'text',
		label = undefined,
		class: klass = ''
	}: {
		icon: IconSource;
		/** `fill` marks the selected place and a status. */
		weight?: IconWeight;
		/** `text` in rows and beside words (16px), `control` in navigation and
		 *  icon buttons (follows the density), or a size in px. */
		size?: 'text' | 'control' | number;
		/** Says what it shows, when nothing next to it does. */
		label?: string;
		class?: string;
	} = $props();

	const px = $derived(
		typeof size === 'number'
			? `${size}px`
			: size === 'control'
				? 'var(--icon-control)'
				: 'var(--icon)'
	);
	const Own = $derived(typeof icon === 'string' ? undefined : (icon as IconOf));
</script>

{#if typeof icon === 'string'}
	<svg
		data-icon={weight}
		viewBox="0 0 256 256"
		fill="currentColor"
		class="shrink-0 {klass}"
		style:width={px}
		style:height={px}
		role={label ? 'img' : undefined}
		aria-label={label}
		aria-hidden={label ? undefined : 'true'}
	>
		<path d={glyphs[meanings[icon]][weight === 'fill' ? 1 : 0]} />
	</svg>
{:else if Own}
	<!-- Sized from outside, so an icon that takes no size prop still fits. -->
	<span
		data-icon="own"
		class="inline-flex shrink-0 [&>svg]:size-full {klass}"
		style:width={px}
		style:height={px}
		role={label ? 'img' : undefined}
		aria-label={label}
		aria-hidden={label ? undefined : 'true'}><Own /></span
	>
{/if}
