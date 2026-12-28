<script lang="ts">
	/**
	 * The menu of a thing, at the pointer, and on a phone a sheet from the bottom,
	 * under the hand that held it. Internal: `ContextMenu` and a list's `menu`.
	 */
	import { DropdownMenu } from 'bits-ui';
	import Sheet from '../dialog/Sheet.svelte';
	import Icon from '../icon/Icon.svelte';
	import { backCloses } from '../popup/back.svelte.js';
	import { edges } from '../popup/edges.js';
	import { breakpoints } from '../theme/breakpoints.svelte.js';
	import Guarded from './Guarded.svelte';
	import MenuItems from './MenuItems.svelte';
	import type { MenuPress } from './press.js';
	import { arranged, type Action } from './types.js';

	let guarded = $state<Guarded>();
	let shown = $state.raw<{ actions: readonly Action[]; title: string; at: MenuPress } | null>(null);
	const menu = $derived(arranged(shown?.actions ?? []));

	/** Whether there is anything to show. */
	export function open(actions: readonly Action[], title: string, at: MenuPress): boolean {
		if (!actions.length) return false;
		shown = { actions, title, at };
		return true;
	}
	/** Without the menu, as by the action's shortcut. */
	export function run(action: Action): void {
		guarded?.run(action);
	}

	/** Bits has no trigger to give the focus back to. */
	function close() {
		const target = shown?.at.target;
		shown = null;
		const from = target?.closest<HTMLElement>('a, button, [tabindex]');
		if (from?.isConnected && document.activeElement === document.body) {
			from.focus({ preventScroll: true });
		}
	}

	// As a sheet it answers by itself.
	backCloses(() => !!shown && !breakpoints.isCompact, close);

	const anchor = $derived(
		shown && { getBoundingClientRect: () => new DOMRect(shown?.at.x, shown?.at.y, 0, 0) }
	);
</script>

{#if shown && breakpoints.isCompact}
	<Sheet open title={shown.title} onclose={close}>
		<div class="min-h-0 overflow-y-auto px-2 pb-2">
			{#each menu.groups as group, i (i)}
				{#if i}<div class="my-1 h-px bg-border"></div>{/if}
				{#each group as a (a.label)}
					<button
						type="button"
						disabled={a.disabled || a.busy}
						class="flex min-h-(--row) w-full items-center gap-3 rounded-sm px-2 text-left text-sm outline-none
						       hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 {a.destructive
							? 'text-destructive'
							: ''}"
						onclick={() => {
							close();
							guarded?.run(a);
						}}
					>
						{#if menu.icons && a.icon}<Icon icon={a.icon} size="control" />{/if}
						{a.label}
					</button>
				{/each}
			{/each}
		</div>
	</Sheet>
{:else if shown}
	<DropdownMenu.Root open onOpenChange={(open) => !open && close()}>
		<DropdownMenu.Portal>
			<DropdownMenu.Content
				customAnchor={anchor}
				side="bottom"
				align="start"
				sideOffset={2}
				collisionPadding={edges()}
				aria-label={shown.title}
				class="z-50 min-w-52 rounded-md border border-border bg-popover p-1
				       text-popover-foreground shadow-md outline-none"
			>
				<MenuItems actions={shown.actions} onrun={(a) => guarded?.run(a)} />
			</DropdownMenu.Content>
		</DropdownMenu.Portal>
	</DropdownMenu.Root>
{/if}
<Guarded bind:this={guarded} />
