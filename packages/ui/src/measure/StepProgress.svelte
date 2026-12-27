<script lang="ts">
	/**
	 * How far something has come through a fixed row of steps: an order, a rank.
	 * Where the names have no room, only the current one is named, with its place
	 * in the row.
	 *
	 * It shows, and nothing in it is pressed; steps the user walks through are a
	 * `Wizard`.
	 */
	import { getKitContext } from '../context/index.js';
	import { breakpoints } from '../theme/breakpoints.svelte.js';
	import { fillOf } from '../theme/tones.js';
	import type { Tone } from '../theme/types.js';
	import { stepFills, type ProgressStep } from './types.js';

	let {
		steps,
		current,
		part = 0,
		label,
		tone = 'primary',
		names = true,
		class: klass = ''
	}: {
		steps: readonly ProgressStep[];
		/** The step it is in, from 0. `steps.length` once all are done. */
		current: number;
		/** How much of that step is done, from 0 to 1. */
		part?: number;
		/** What has come this far, for a screen reader. */
		label: string;
		tone?: Tone;
		/** Off in a row of a list, where the bar stands alone. */
		names?: boolean;
		class?: string;
	} = $props();

	const kit = getKitContext();
	/** The pixels a name needs before it is worth reading. */
	const ROOM = 88;
	let width = $state(0);

	const fills = $derived(stepFills(steps.length, current, part));
	const look = $derived(fillOf(tone));
	const at = $derived(Math.min(Math.max(current, 0), steps.length - 1));
	const place = $derived(kit.labels.stepCount({ step: at + 1, total: steps.length }));
	const roomy = $derived(width === 0 || breakpoints.room(width) / steps.length >= ROOM);
</script>

{#if steps.length}
	<div
		bind:clientWidth={width}
		class="min-w-0 {klass}"
		role="progressbar"
		aria-label={label}
		aria-valuemin={0}
		aria-valuemax={steps.length}
		aria-valuenow={Math.min(Math.max(current, 0), steps.length)}
		aria-valuetext="{place}, {steps[at].label}"
	>
		<div class="flex gap-1">
			{#each steps as step, i (i)}
				<div class="min-w-0 flex-1">
					<div
						class="h-1.5 overflow-hidden rounded-sm {i === current
							? 'bg-accent ring-1 ring-primary ring-inset'
							: 'bg-muted'}"
					>
						<div
							class="h-full {look.class}"
							data-fill
							style="width:{fills[i] * 100}%;{look.style ?? ''}"
						></div>
					</div>
					{#if names && roomy}
						<div
							class="mt-1.5 text-xs {i === current
								? 'font-medium'
								: i < current
									? ''
									: 'text-muted-foreground'}"
						>
							<div class="truncate" data-tip={step.label}>{step.label}</div>
							{#if step.detail}
								<div class="truncate font-normal text-muted-foreground" data-tip={step.detail}>
									{step.detail}
								</div>
							{/if}
						</div>
					{/if}
				</div>
			{/each}
		</div>
		{#if names && !roomy}
			<div class="mt-1.5 flex items-baseline gap-2 text-xs">
				<span class="min-w-0 flex-1 truncate font-medium">{steps[at].label}</span>
				<span class="shrink-0 text-muted-foreground tabular-nums">{place}</span>
			</div>
		{/if}
	</div>
{/if}
