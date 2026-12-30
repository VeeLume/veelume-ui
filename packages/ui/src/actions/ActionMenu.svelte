<script lang="ts">
	/**
	 * Tier ③: rare or destructive actions behind a More button. It opens at that
	 * button at every width.
	 *
	 * bits-ui's menu, because this is the one place the accessibility work is not
	 * optional: moving by arrow keys and by letters, Escape, and the focus going back
	 * to the button.
	 */
	import { DropdownMenu } from 'bits-ui';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import { backCloses } from '../popup/back.svelte.js';
	import { edges } from '../popup/edges.js';
	import Guarded from './Guarded.svelte';
	import MenuItems from './MenuItems.svelte';
	import { bindShortcut } from '../keys/index.js';
	import { isReady, type Action } from './types.js';

	let {
		actions,
		label = undefined
	}: {
		actions: readonly Action[];
		label?: string;
	} = $props();

	const kit = getKitContext();
	const trigger = $derived(label ?? kit.labels.moreActions());

	let guarded = $state<Guarded>();
	let button = $state<HTMLElement | null>(null);
	$effect(() => {
		const ends = actions
			.filter((a) => a.shortcut && isReady(a))
			.map((a) =>
				bindShortcut(
					a.shortcut!,
					() => guarded?.run(a),
					() => button
				)
			);
		return () => ends.forEach((end) => end());
	});
	/**
	 * ⚑ Controlled only so the Portal can be gated — the same bits-ui 2.18
	 * presence regression `Dialog` hit: the content stayed MOUNTED and visible
	 * at `data-state="closed"`, so a dismissed menu hung over the page and
	 * swallowed clicks. Nothing else reads this; bits still drives every
	 * open/close decision through the binding.
	 */
	let open = $state(false);
	backCloses(
		() => open,
		() => (open = false)
	);
</script>

<DropdownMenu.Root bind:open>
	<DropdownMenu.Trigger
		bind:ref={button}
		class="vk-control inline-flex size-(--control) shrink-0 items-center justify-center rounded-md text-muted-foreground
		       transition-colors hover:bg-muted hover:text-foreground
		       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
		aria-label={trigger}
		data-tip={trigger}
	>
		<Icon icon="more" size="control" />
	</DropdownMenu.Trigger>

	{#if open}
		<DropdownMenu.Portal>
			<DropdownMenu.Content
				class="z-50 min-w-52 rounded-md border border-border bg-popover p-1
			       text-popover-foreground shadow-md outline-none"
				align="end"
				sideOffset={4}
				collisionPadding={edges()}
			>
				<MenuItems {actions} onrun={(a) => guarded?.run(a)} />
			</DropdownMenu.Content>
		</DropdownMenu.Portal>
	{/if}
</DropdownMenu.Root>
<Guarded bind:this={guarded} />
