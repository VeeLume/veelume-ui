<script lang="ts">
	/**
	 * A day to pick from a month, the panel behind `DateInput`'s button.
	 *
	 * The heading zooms out: a month's days, then the year's months, then twelve
	 * years, and picking one zooms back in. A birthday decades away is four clicks
	 * instead of hundreds. All three grids have the same size, so nothing jumps.
	 *
	 * Names are in the language of the text and the week starts where the region
	 * starts it, so an English app with German formatting shows "December" and
	 * begins on Monday. bits-ui has the day grid and its keys: arrows move by day
	 * and week, Page up and down by month, Enter picks. The other two grids answer
	 * to the same keys.
	 */
	import { tick } from 'svelte';
	import { Calendar } from 'bits-ui';
	import { getDayOfWeek, getLocalTimeZone, today, CalendarDate } from '@internationalized/date';
	import type { DateValue } from '@internationalized/date';
	import Icon from '../icon/Icon.svelte';
	import Button from '../actions/Button.svelte';
	import { getKitContext } from '../context/index.js';
	import { namesLocale } from '../format/index.js';

	let {
		value,
		onpick
	}: {
		value: CalendarDate | undefined;
		/** The day picked, or null for Clear. */
		onpick: (next: string | null) => void;
	} = $props();

	const kit = getKitContext();
	const locale = $derived(
		namesLocale({ message: kit.messageLocale, formatting: kit.formattingLocale })
	);
	// How far a known Monday is into the region's week says where that week starts.
	const weekStartsOn = $derived(
		((8 - getDayOfWeek(new CalendarDate(2024, 1, 1), locale)) % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6
	);
	const now = today(getLocalTimeZone());

	let mode = $state<'days' | 'months' | 'years'>('days');
	/** The day in view, which is also where the keyboard is. */
	// svelte-ignore state_referenced_locally
	let view = $state<DateValue>(value ?? now);
	const iso = (d: DateValue) => new CalendarDate(d.year, d.month, d.day).toString();

	const YEARS = 12;
	const firstYear = $derived(Math.floor(view.year / YEARS) * YEARS);

	const cells = $derived(
		mode === 'months'
			? Array.from({ length: 12 }, (_, i) => ({
					at: view.set({ month: i + 1 }),
					text: kit.format.date(new Date(view.year, i, 1), { month: 'short' }),
					picked: value?.year === view.year && value.month === i + 1,
					current: now.year === view.year && now.month === i + 1,
					inView: view.month === i + 1
				}))
			: Array.from({ length: YEARS }, (_, i) => ({
					at: view.set({ year: firstYear + i }),
					text: String(firstYear + i),
					picked: value?.year === firstYear + i,
					current: now.year === firstYear + i,
					inView: view.year === firstYear + i
				}))
	);

	const heading = $derived(
		mode === 'days'
			? kit.format.date(new Date(view.year, view.month - 1, 1), { month: 'long', year: 'numeric' })
			: mode === 'months'
				? String(view.year)
				: `${firstYear}–${firstYear + YEARS - 1}`
	);
	const back = $derived(
		{
			days: kit.labels.previousMonth,
			months: kit.labels.previousYear,
			years: kit.labels.earlierYears
		}[mode]()
	);
	const forth = $derived(
		{ days: kit.labels.nextMonth, months: kit.labels.nextYear, years: kit.labels.laterYears }[
			mode
		]()
	);

	let root = $state<HTMLElement | null>(null);

	async function show(next: DateValue, as = mode) {
		view = next;
		mode = as;
		await tick();
		// The day grid starts on the stored value whenever it appears.
		view = next;
		await tick();
		root?.querySelector<HTMLElement>('[data-popup-focus]')?.focus({ preventScroll: true });
	}

	/** One page of whatever is shown. Focus stays on the arrow, to press again. */
	function page(by: 1 | -1) {
		view = view.add(
			mode === 'days' ? { months: by } : { years: by * (mode === 'months' ? 1 : YEARS) }
		);
	}

	/** bits-ui leaves these two to the app. */
	function onDaysKey(e: KeyboardEvent) {
		const pages = { PageUp: -1, PageDown: 1 }[e.key];
		if (!pages) return;
		e.preventDefault();
		show(view.add({ months: pages }));
	}

	function onkeydown(e: KeyboardEvent) {
		const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[e.key];
		const pages = { PageUp: -1, PageDown: 1 }[e.key];
		if (!by && !pages) return;
		e.preventDefault();
		if (mode === 'months') show(view.add(by ? { months: by } : { years: pages }));
		else show(view.add({ years: by ?? pages! * YEARS }));
	}

	const step =
		'inline-flex size-(--control) items-center justify-center rounded-sm text-muted-foreground ' +
		'hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';
</script>

<div bind:this={root}>
	<div class="flex items-center justify-between">
		<button type="button" class={step} aria-label={back} data-tip={back} onclick={() => page(-1)}>
			<Icon icon="previous" />
		</button>
		{#if mode === 'years'}
			<span class="text-sm font-semibold tabular-nums" aria-live="polite">{heading}</span>
		{:else}
			<button
				type="button"
				class="inline-flex h-(--control) items-center rounded-sm px-3 text-sm font-semibold hover:bg-muted
				       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
				data-tip={mode === 'days' ? kit.labels.pickMonth() : kit.labels.pickYear()}
				onclick={() => show(view, mode === 'days' ? 'months' : 'years')}
			>
				<span aria-live="polite">{heading}</span>
			</button>
		{/if}
		<button type="button" class={step} aria-label={forth} data-tip={forth} onclick={() => page(1)}>
			<Icon icon="next" />
		</button>
	</div>

	{#if mode === 'days'}
		<Calendar.Root
			type="single"
			{value}
			bind:placeholder={view}
			{locale}
			{weekStartsOn}
			weekdayFormat="short"
			fixedWeeks
			calendarLabel={kit.labels.pickDate()}
			onkeydown={onDaysKey}
			onValueChange={(v) => onpick(iso(v ?? view))}
		>
			{#snippet children({ months, weekdays })}
				{#each months as month (month.value.toString())}
					<Calendar.Grid class="mt-1 border-collapse">
						<Calendar.GridHead>
							<Calendar.GridRow class="flex">
								{#each weekdays as day, i (i)}
									<Calendar.HeadCell
										class="h-6 w-(--control) py-1 text-center text-xs font-normal text-muted-foreground"
										>{day}</Calendar.HeadCell
									>
								{/each}
							</Calendar.GridRow>
						</Calendar.GridHead>
						<Calendar.GridBody>
							{#each month.weeks as week, w (w)}
								<Calendar.GridRow class="flex">
									{#each week as date (date.toString())}
										<Calendar.Cell {date} month={month.value} class="p-0">
											<Calendar.Day
												data-popup-focus={iso(date) === iso(view) ? '' : undefined}
												class="relative inline-flex size-(--control) cursor-pointer items-center justify-center
												       rounded-sm text-sm tabular-nums not-data-selected:hover:bg-muted
												       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none
												       data-disabled:pointer-events-none
												       data-outside-month:pointer-events-none data-outside-month:text-faint
												       data-today:font-semibold not-data-selected:data-today:text-primary
												       data-selected:bg-primary data-selected:text-primary-foreground"
											/>
										</Calendar.Cell>
									{/each}
								</Calendar.GridRow>
							{/each}
						</Calendar.GridBody>
					</Calendar.Grid>
				{/each}
			{/snippet}
		</Calendar.Root>
	{:else}
		<!-- As large as the day grid: seven columns, a row of names, six weeks. -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			class="mt-1 grid h-[calc(var(--control)*6+1.5rem)] w-[calc(var(--control)*7)] grid-cols-3 grid-rows-4 gap-1"
			{onkeydown}
		>
			{#each cells as cell (cell.text)}
				<button
					type="button"
					aria-pressed={cell.picked}
					tabindex={cell.inView ? 0 : -1}
					data-popup-focus={cell.inView ? '' : undefined}
					class="rounded-sm text-sm tabular-nums focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none
					       {cell.picked
						? 'bg-primary text-primary-foreground'
						: cell.current
							? 'font-semibold text-primary hover:bg-muted'
							: 'hover:bg-muted'}"
					onclick={() => show(cell.at, mode === 'years' ? 'months' : 'days')}>{cell.text}</button
				>
			{/each}
		</div>
	{/if}

	<div class="mt-2 flex justify-between border-t border-border pt-2">
		<!-- Shows today and leaves the picking to the reader: Enter or a click. -->
		<Button variant="ghost" onclick={() => show(now, 'days')}>{kit.labels.today()}</Button>
		{#if value}
			<Button variant="ghost" onclick={() => onpick(null)}>{kit.labels.clear()}</Button>
		{/if}
	</div>
</div>
