<script lang="ts" generics="T extends Record<string, unknown>">
	/** A row of `EditableRows` to be read, where the columns have no room. Pressed,
	 *  it opens its fields. Internal. */
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import type { FieldSpec, RowLine } from './types.js';
	import { written } from './written.js';

	let {
		row,
		fields,
		line = undefined,
		marked = false,
		landed = false,
		problem = null,
		onopen = undefined
	}: {
		row: T;
		fields: FieldSpec<T>[];
		line?: RowLine;
		marked?: boolean;
		landed?: boolean;
		/** Why a move of this row was not kept. */
		problem?: string | null;
		/** Left out where nothing about it can be changed. */
		onopen?: () => void;
	} = $props();

	const kit = getKitContext();
	const title = $derived(
		line?.title ?? (fields[0] && written(fields[0], row, kit)) ?? kit.labels.notSet()
	);
	/** Every other value with its name. Yes is the name alone, and no is nothing. */
	const others = $derived(
		fields.slice(1).flatMap((f) => {
			if (f.kind === 'boolean') return row[f.name] ? [{ label: f.label, value: '' }] : [];
			const value = written(f, row, kit);
			return value === null ? [] : [{ label: f.label, value }];
		})
	);
	const look =
		'flex min-h-(--row-double) w-full items-center gap-(--gap) px-(--pad) py-1.5 text-left text-sm';
</script>

{#snippet body()}
	<span class="min-w-0 flex-1">
		<span class="block wrap-break-word">{title}</span>
		{#if line}
			{#if line.subtitle}
				<span class="block text-xs wrap-break-word text-muted-foreground">{line.subtitle}</span>
			{/if}
		{:else if others.length}
			<span class="flex flex-wrap gap-x-4 text-xs text-muted-foreground">
				{#each others as o (o.label)}
					<span class="min-w-0 wrap-break-word"
						>{o.label}{#if o.value}&nbsp;<span class="text-foreground tabular-nums">{o.value}</span
							>{/if}</span
					>
				{/each}
			</span>
		{/if}
	</span>
	{#if line?.trailing}<span class="shrink-0 tabular-nums">{line.trailing}</span>{/if}
{/snippet}

<li class="{marked ? 'bg-muted' : ''} {landed ? 'vk-landed' : ''}">
	{#if onopen}
		<button
			type="button"
			aria-haspopup="dialog"
			class="{look} hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring
			       focus-visible:outline-none focus-visible:ring-inset"
			onclick={onopen}>{@render body()}</button
		>
	{:else}
		<div class={look}>{@render body()}</div>
	{/if}
	{#if problem}
		<p class="flex gap-1.5 px-(--pad) pb-2 text-xs text-destructive" role="alert">
			<Icon icon="failed" weight="fill" class="mt-px" />
			<span class="min-w-0 wrap-break-word">{problem}</span>
		</p>
	{/if}
</li>
