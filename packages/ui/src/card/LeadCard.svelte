<script lang="ts">
	/**
	 * The one card on a page that stands out: what to do or look at next. A tint,
	 * a picture at its start, a larger title and one action.
	 *
	 * Its action is the page's main button, so a page has one lead card and no
	 * other solid button.
	 */
	import type { Snippet } from 'svelte';
	import ActionButton from '../actions/ActionButton.svelte';
	import type { Action } from '../actions/types.js';
	import Icon from '../icon/Icon.svelte';
	import type { Icon as IconSource } from '../theme/types.js';

	let {
		title,
		about = undefined,
		action = undefined,
		icon = undefined,
		image = undefined,
		heading = 'h2',
		wide = true,
		class: klass = '',
		picture,
		children
	}: {
		title: string;
		/** Why this one, above the title: "Next to finish". */
		about?: string;
		action?: Action;
		/** What stands at its start, one of three. An icon on the accent. */
		icon?: IconSource;
		/** The address of a picture; it fills the space. */
		image?: string;
		/** A drawing of the app's own. */
		picture?: Snippet;
		heading?: 'h2' | 'h3';
		/** The whole row of a page of cards. */
		wide?: boolean;
		class?: string;
		/** The sentence or the bar under the title. */
		children?: Snippet;
	} = $props();
</script>

<!-- The card asks how wide it is itself: beside another one it is narrow on a
     wide window. -->
<div class="@container min-w-0 {wide ? 'col-span-full' : ''} {klass}">
	<section
		class="flex h-full flex-col overflow-hidden rounded-lg bg-accent text-sm text-accent-foreground
		       @md:flex-row"
	>
		{#if picture || image || icon}
			<div
				class="relative grid h-24 shrink-0 place-items-center overflow-hidden bg-primary
				       text-primary-foreground @md:h-auto @md:min-h-28 @md:w-28 @xl:w-44"
				aria-hidden="true"
			>
				{#if picture}
					{@render picture()}
				{:else if image}
					<img src={image} alt="" class="absolute inset-0 size-full object-cover" />
				{:else if icon}
					<Icon {icon} size={48} />
				{/if}
			</div>
		{/if}
		<div
			class="flex min-w-0 flex-1 flex-col items-start gap-(--gap) p-(--pad) @xl:flex-row @xl:items-end"
		>
			<div class="flex min-w-0 flex-1 flex-col gap-1 self-stretch">
				{#if about}<p class="text-xs text-muted-foreground">{about}</p>{/if}
				<svelte:element this={heading} class="text-xl leading-snug font-semibold wrap-break-word"
					>{title}</svelte:element
				>
				{@render children?.()}
			</div>
			{#if action}
				<ActionButton variant="primary" {action} />
			{/if}
		</div>
	</section>
</div>
