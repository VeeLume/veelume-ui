<script lang="ts">
	/** The open list of `Select` and `Combobox`, who decide what a key does. Internal. */
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import type { StatusTone } from '../theme/types.js';
	import type { OptionGroup } from './options.js';
	import type { SelectOption } from './types.js';

	let {
		groups,
		value,
		active,
		id,
		label = undefined,
		empty = undefined,
		element = $bindable(null),
		onkeydown = undefined,
		onpick,
		onactive
	}: {
		groups: OptionGroup[];
		value: string;
		/** The option the keyboard is on. */
		active: number;
		id: string;
		label?: string;
		/** With no options: why. */
		empty?: string;
		element?: HTMLElement | null;
		/** Given when the list itself takes the focus. */
		onkeydown?: (e: KeyboardEvent) => void;
		onpick: (option: SelectOption) => void;
		onactive: (index: number) => void;
	} = $props();

	const kit = getKitContext();

	// Columns line up: once one option has a figure, every option keeps its place.
	const all = $derived(groups.flatMap((g) => g.items.map((i) => i.option)));
	const meters = $derived(all.some((o) => o.meter !== undefined));
	const details = $derived(all.some((o) => o.detail));
	const codes = $derived(all.some((o) => o.code));
	// One grid for the whole list. The rows take their columns from it.
	const columns = $derived(
		[codes && 'auto', '1fr', meters && 'auto', details && 'auto', '1rem'].filter(Boolean).join(' ')
	);
	const meterTone: Record<StatusTone, string> = {
		primary: 'text-primary',
		neutral: 'text-muted-foreground',
		success: 'text-success',
		warning: 'text-warning',
		destructive: 'text-destructive',
		info: 'text-info'
	};
</script>

<div
	bind:this={element}
	{id}
	role="listbox"
	aria-label={label}
	tabindex={onkeydown ? -1 : undefined}
	aria-activedescendant={onkeydown && all[active] ? `${id}-${active}` : undefined}
	class="grid gap-x-3 focus:outline-none"
	style:grid-template-columns={columns}
	{onkeydown}
>
	{#each groups as g, gi (g.name)}
		<div
			role="group"
			aria-label={g.name || undefined}
			class="col-span-full grid grid-cols-subgrid gap-y-px {gi
				? 'mt-1 border-t border-border pt-1'
				: ''}"
		>
			{#if g.name}
				<span class="col-span-full px-2 pt-1 pb-0.5 text-xs font-medium text-muted-foreground"
					>{g.name}</span
				>
			{/if}
			{#each g.items as { option: o, index } (o.value)}
				{@const current = o.value === value}
				<!-- The focus stays in the field that opened the list. -->
				<!-- svelte-ignore a11y_click_events_have_key_events -->
				<div
					id="{id}-{index}"
					role="option"
					tabindex="-1"
					aria-selected={current}
					class="col-span-full grid min-h-(--control) scroll-mt-14 cursor-pointer grid-cols-subgrid items-center rounded-sm px-2 text-sm
					       {current ? 'bg-accent font-semibold text-foreground' : ''}
					       {!current && index === active ? 'bg-muted text-foreground' : ''}
					       {!current && index !== active ? 'text-muted-foreground' : ''}"
					onmousedown={(e) => e.preventDefault()}
					onclick={() => onpick(o)}
					onmousemove={() => onactive(index)}
				>
					{#if codes}
						<span class="tabular-nums">{o.code ?? ''}</span>
					{/if}
					<span class="min-w-0 wrap-break-word">{o.label}</span>
					{#if meters}
						<span
							aria-hidden="true"
							class="h-1 w-10 overflow-hidden rounded-full {o.meter === undefined
								? ''
								: `bg-muted ${meterTone[o.tone ?? 'primary']}`}"
							>{#if o.meter !== undefined}<span
									class="block h-full rounded-full bg-current"
									style:width="{Math.max(0, Math.min(1, o.meter)) * 100}%"
								></span>{/if}</span
						>
					{/if}
					{#if details}
						<span
							class="max-w-44 text-right text-xs font-normal wrap-break-word text-muted-foreground tabular-nums"
							>{o.detail ?? ''}</span
						>
					{/if}
					<span class="text-primary"
						>{#if current}<Icon icon="done" />{/if}</span
					>
				</div>
			{/each}
		</div>
	{/each}
	{#if !all.length}
		<p class="col-span-full px-2 py-1.5 text-sm text-muted-foreground">
			{empty ?? kit.labels.empty()}
		</p>
	{/if}
</div>
