<script lang="ts">
	/**
	 * The date and time fields, in the one place their reason-to-exist is
	 * VISIBLE: the gallery's formatting-locale switcher (top right) shadows
	 * the kit context, so flipping it reorders the date's segments and
	 * toggles the clock between 24h and am/pm — live proof the fields follow
	 * the DOCUMENT's locale, which is exactly what a native input and an
	 * unwrapped bits-ui field cannot do.
	 */
	import { DateInput, TimeInput } from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';

	let date = $state<string | null>('2026-04-05');
	let time = $state<string | null>('15:30');
</script>

<div class="grid max-w-3xl gap-6 p-4">
	<div>
		<h2 class="text-lg font-semibold">Date and time</h2>
		<p class="text-sm text-muted-foreground">
			Typed part by part, or picked from the panel behind the button. Order, clock and the first day
			of the week follow the region; names follow the language. Change both above to see it.
		</p>
	</div>

	<Case
		title="Date"
		note="The button, or Alt and the down arrow, opens the calendar. Its heading leads to the months and then the years. Today shows today and leaves the picking to you."
	>
		<div class="flex flex-wrap items-center gap-4">
			<DateInput value={date} onchange={(d) => (date = d)} />
			<span class="text-xs text-muted-foreground">
				stored as <code>{date ?? 'null'}</code>
			</span>
		</div>
	</Case>

	<Case
		title="Time"
		note="The hour first, then the minute, and OK stores it. A tap on the minutes snaps to five, dragging the hand or typing takes any. A region with am and pm has one ring and a switch, the others two rings."
	>
		<div class="flex flex-wrap items-center gap-4">
			<TimeInput value={time} onchange={(t) => (time = t)} />
			<span class="text-xs text-muted-foreground">
				stored as <code>{time ?? 'null'}</code>
			</span>
		</div>
	</Case>

	<Case
		title="Empty and disabled"
		note="A part not typed yet is a word, so it follows the language."
	>
		<div class="flex flex-wrap items-center gap-4">
			<DateInput value={null} onchange={() => {}} />
			<DateInput value="2026-04-05" disabled onchange={() => {}} />
			<TimeInput value={null} onchange={() => {}} />
		</div>
	</Case>
</div>
