<script lang="ts">
	/**
	 * Where it is much and where little, over two things at once: weekdays and hours.
	 * The more, the further a cell is from the ground.
	 *
	 * It is a table, and each cell holds its value for a screen reader. Whoever needs
	 * the exact figures of all of them needs a real table.
	 */
	import { getKitContext } from '../context/index.js';
	import { writeFigure, type FigureUnit } from '../format/figure.js';
	import { shareOf } from '../measure/types.js';
	import { place } from '../popup/place.js';
	import { scrollToElement } from '../scroll/index.js';
	import { look } from '../tooltip/look.js';
	import { isValue } from './types.js';

	let {
		label,
		rows,
		columns,
		values,
		totals = false,
		detail = undefined,
		kind = undefined,
		digits = undefined,
		unit = undefined,
		empty = undefined,
		onpick = undefined,
		picked = undefined,
		class: klass = ''
	}: FigureUnit & {
		/** What is shown, for a screen reader: "Sales per month". */
		label: string;
		rows: readonly string[];
		columns: readonly string[];
		/** Row by row. `null` where there is none, which is not zero. */
		values: readonly (readonly (number | null)[])[];
		/** The sums at the ends, for what can be added up. */
		totals?: boolean;
		/** A second line in the card, or why there is no value: "Closed". */
		detail?: (row: number, column: number) => string | undefined;
		empty?: string;
		/** A cell was clicked, or Enter pressed on it. */
		onpick?: (row: number, column: number) => void;
		/** What is shown elsewhere because it was clicked: a row, a column or one cell. */
		picked?: { row?: number; column?: number };
		class?: string;
	} = $props();

	const kit = getKitContext();
	const real = $derived(values.flat().filter(isValue));
	const most = $derived(Math.max(0, ...real));
	const say = (v: number | null | undefined) =>
		isValue(v) ? writeFigure(v, { kind, digits, unit }, kit.format) : kit.labels.noValue();
	const sum = (of: readonly (number | null | undefined)[]) =>
		of.reduce((n: number, v) => n + (isValue(v) ? v : 0), 0);
	const shade = (share: number) =>
		`background:color-mix(in oklab, var(--primary) ${Math.round(8 + 92 * share)}%, var(--card))`;

	type Cell = { row: number; column: number };
	let grid = $state<HTMLElement | null>(null);
	let card = $state<HTMLElement | null>(null);
	let read = $state<Cell | null>(null);
	let placed = $state(false);

	const cellAt = (node: Element | null): Cell | null => {
		const cell = node?.closest<HTMLElement>('[data-cell]');
		if (!cell || !grid?.contains(cell)) return null;
		const [row, column] = cell.dataset.cell!.split(' ').map(Number);
		return { row, column };
	};
	function press(e: KeyboardEvent) {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		const by = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[
			e.key
		];
		if (by) {
			const from = read ?? { row: 0, column: 0 };
			const inside = (n: number, count: number) => Math.min(count - 1, Math.max(0, n));
			read = {
				row: inside(from.row + by[0], rows.length),
				column: inside(from.column + by[1], columns.length)
			};
		} else if (e.key === 'Home' && read) read = { ...read, column: 0 };
		else if (e.key === 'End' && read) read = { ...read, column: columns.length - 1 };
		else if ((e.key === 'Enter' || e.key === ' ') && read && onpick) onpick(read.row, read.column);
		else if (e.key === 'Escape' && read) read = null;
		else return;
		e.preventDefault();
		e.stopPropagation();
	}

	$effect(() => {
		const cell = read && grid?.querySelector(`[data-cell="${read.row} ${read.column}"]`);
		if (!cell || !card) {
			placed = false;
			return;
		}
		scrollToElement(cell, { move: 'jump' });
		if (!card.matches(':popover-open')) card.showPopover();
		return place(cell, card, { onplaced: () => (placed = true) });
	});
</script>

{#if !real.length}
	<p class="py-6 text-center text-sm text-muted-foreground {klass}">
		{empty ?? kit.labels.nothingYet()}
	</p>
{:else}
	<div class="min-w-0 {klass}">
		<!-- Focused as a whole: it may scroll sideways, and the arrow keys go through it. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
		<div
			bind:this={grid}
			role="group"
			aria-label={label}
			tabindex="0"
			class="overflow-x-auto rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
			onpointermove={(e) => e.pointerType !== 'touch' && (read = cellAt(e.target as Element))}
			onpointerleave={(e) => e.pointerType !== 'touch' && (read = null)}
			onclick={(e) => {
				read = cellAt(e.target as Element);
				if (read) onpick?.(read.row, read.column);
			}}
			onfocus={(e) => e.currentTarget.matches(':focus-visible') && (read ??= { row: 0, column: 0 })}
			onblur={() => (read = null)}
			onkeydown={press}
		>
			<table class="w-full border-separate border-spacing-0.5 text-xs tabular-nums">
				<thead class="text-muted-foreground">
					<tr>
						<td></td>
						{#each columns as c, i (i)}
							<!-- Equally wide, whatever stands above them. -->
							<th
								scope="col"
								style="width:{100 / columns.length}%"
								aria-current={picked?.column === i ? 'true' : undefined}
								class="border-b-2 pb-0.5 sm:px-0.5 {picked?.column === i
									? 'border-primary font-medium text-foreground'
									: 'border-transparent font-normal'}">{c}</th
							>
						{/each}
						{#if totals}<th scope="col" class="pl-2 text-right font-normal">{kit.labels.total()}</th
							>{/if}
					</tr>
				</thead>
				<tbody>
					{#each rows as r, row (row)}
						<tr>
							<th
								scope="row"
								aria-current={picked?.row === row ? 'true' : undefined}
								class="sticky left-0 z-1 bg-card pr-2 text-left sm:whitespace-nowrap {picked?.row ===
								row
									? 'font-medium text-foreground'
									: 'font-normal text-muted-foreground'}">{r}</th
							>
							{#each columns as _, column (column)}
								{@const v = values[row]?.[column]}
								<td
									data-cell="{row} {column}"
									class="h-7 min-w-6 rounded-[3px] p-0 {onpick ? 'cursor-pointer' : ''} {isValue(v)
										? ''
										: 'border border-border'} {read?.row === row && read.column === column
										? 'outline-2 outline-foreground'
										: ''}"
									style={isValue(v) ? shade(shareOf(v, most)) : undefined}
								>
									<span class="sr-only">{say(v)}</span>
								</td>
							{/each}
							{#if totals}
								<td class="pl-2 text-right whitespace-nowrap">{say(sum(values[row] ?? []))}</td>
							{/if}
						</tr>
					{/each}
				</tbody>
				{#if totals}
					<tfoot class="text-muted-foreground">
						<tr>
							<th scope="row" class="sticky left-0 z-1 bg-card pr-2 text-left font-normal"
								>{kit.labels.total()}</th
							>
							{#each columns as _, column (column)}
								<td class="pt-0.5 text-center whitespace-nowrap sm:px-0.5"
									>{kit.format.number(sum(values.map((v) => v[column])), {
										notation: 'compact',
										maximumFractionDigits: 1
									})}</td
								>
							{/each}
							<td class="pl-2 text-right whitespace-nowrap text-foreground">{say(sum(real))}</td>
						</tr>
					</tfoot>
				{/if}
			</table>
		</div>
		<!-- The scale. -->
		<p
			class="mt-2 flex items-center justify-end gap-1.5 text-xs text-muted-foreground tabular-nums"
			aria-hidden="true"
		>
			<span
				>{writeFigure(0, { kind, digits: kind === 'money' ? 0 : digits, unit }, kit.format)}</span
			>
			<span class="flex gap-0.5">
				{#each [0, 0.25, 0.5, 0.75, 1] as share (share)}
					<span class="h-2.5 w-4 rounded-[2px]" style={shade(share)}></span>
				{/each}
			</span>
			<span>{say(most)}</span>
		</p>
	</div>
	{#if read}
		{@const v = values[read.row]?.[read.column]}
		{@const more = detail?.(read.row, read.column)}
		<div
			bind:this={card}
			popover="manual"
			aria-hidden="true"
			class="{look} pointer-events-none max-w-72 px-2.5 py-1.5 {placed ? '' : 'invisible'}"
		>
			<p class="text-muted-foreground">{rows[read.row]}, {columns[read.column]}</p>
			{#if isValue(v) || !more}<p class="font-medium tabular-nums">{say(v)}</p>{/if}
			{#if more}<p class={isValue(v) ? 'text-xs text-muted-foreground' : ''}>{more}</p>{/if}
		</div>
	{/if}
{/if}
