<script lang="ts">
	/**
	 * A time to pick from a clock, the panel behind `TimeInput`'s button. It
	 * follows Android's, which most people have used: the hour, then the minute, on
	 * the same face, with the two shown large above it and a tap on either going
	 * back to it. Nothing is stored before OK, so a slip on the face costs nothing.
	 *
	 * A 24-hour region has two rings, morning outside and afternoon inside. A
	 * 12-hour one has a single ring and a switch for the half of the day.
	 *
	 * The whole face takes the pointer, not the figures: the nearest one is meant,
	 * so nothing has to be hit exactly. A tap on the minutes snaps to `step`, and
	 * dragging the hand goes minute by minute. To the keyboard and a screen reader
	 * the face is a slider, and Enter goes on to the minutes and then finishes.
	 *
	 * Android's switch to typing is left out: the field itself is typed into.
	 */
	import { tick } from 'svelte';
	import Button from '../actions/Button.svelte';
	import { getKitContext } from '../context/index.js';
	import { dayHalves, minuteAt, placeAt, pointAt } from './clock.js';

	let {
		hour,
		minute,
		step = 5,
		onpick,
		oncancel
	}: {
		hour: number | null;
		minute: number | null;
		step?: number;
		onpick: (hour: number, minute: number) => void;
		oncancel: () => void;
	} = $props();

	type Mode = 'hour' | 'minute';

	const kit = getKitContext();
	const two = (n: number) => String(n).padStart(2, '0');
	const rings = $derived(kit.hourCycle === 24);
	const halves = $derived(dayHalves(kit.formattingLocale));

	// The panel mounts when it opens, so these start from the stored time.
	// svelte-ignore state_referenced_locally
	let h = $state(hour);
	// svelte-ignore state_referenced_locally
	let m = $state(minute);
	let mode = $state<Mode>('hour');
	/** Which half a first hour falls in, while there is none to tell. */
	let afternoon = $state(false);

	const pm = $derived(h === null ? afternoon : h >= 12);
	const now = $derived(mode === 'hour' ? h : m);

	const hourText = (n: number) => (rings ? two(n) : String(n % 12 || 12));

	/** Ring radii in controls; the face is seven of them across. */
	const OUTER = 2.95;
	const INNER = 1.95;
	const isInner = (of: Mode, n: number) => of === 'hour' && rings && n >= 12;

	const figures = $derived({
		hour: Array.from({ length: rings ? 24 : 12 }, (_, i) => {
			const value = rings ? i : i + (pm ? 12 : 0);
			return { value, text: hourText(value), at: (i % 12) / 12 };
		}),
		minute: Array.from({ length: 12 }, (_, i) => ({ value: i * 5, text: two(i * 5), at: i / 12 }))
	});
	const place = (at: number, radius: number) => {
		const { x, y } = pointAt(at);
		return `left:calc(50% + var(--control) * ${(x * radius).toFixed(4)});top:calc(50% + var(--control) * ${(y * radius).toFixed(4)})`;
	};

	// Counted on past a full turn, so the hand takes the short way round: from
	// 55 to 5 minutes it crosses the top instead of sweeping back.
	let last = 0;
	const angle = $derived.by(() => {
		if (now === null) return last;
		const at = mode === 'hour' ? (now % 12) / 12 : now / 60;
		return (last = at + Math.round(last - at));
	});

	/** A figure the hand's end half covers, which reads as neither. */
	const covered = (of: Mode, value: number) => {
		if (of !== mode || mode === 'hour' || now === null || value === now) return false;
		const apart = Math.abs(value - now);
		return Math.min(apart, 60 - apart) <= 2;
	};

	let face = $state<HTMLElement | null>(null);
	let start: { x: number; y: number } | null = null;
	/** Under a moving pointer the hand is where the pointer is, at once. */
	let dragging = $state(false);

	function take(e: PointerEvent) {
		const box = face!.getBoundingClientRect();
		const x = e.clientX - box.left - box.width / 2;
		const y = e.clientY - box.top - box.height / 2;
		if (mode === 'minute') {
			m = minuteAt(x, y, dragging ? 1 : step);
			return;
		}
		const inner = Math.hypot(x, y) < ((OUTER + INNER) / 2 / 7) * box.width;
		h = placeAt(x, y) + ((rings ? inner : pm) ? 12 : 0);
		m ??= 0;
	}

	function onpointerdown(e: PointerEvent) {
		if (e.button !== 0) return;
		face!.setPointerCapture(e.pointerId);
		start = { x: e.clientX, y: e.clientY };
		take(e);
	}
	function onpointermove(e: PointerEvent) {
		if (!start) return;
		// A finger never holds quite still; a tap must stay a tap.
		if (!dragging && Math.hypot(e.clientX - start.x, e.clientY - start.y) <= 6) return;
		dragging = true;
		take(e);
	}
	function onpointerup() {
		if (!start) return;
		start = null;
		dragging = false;
		mode = 'minute';
	}
	function onpointercancel() {
		start = null;
		dragging = false;
	}

	function finish() {
		if (h !== null) onpick(h, m ?? 0);
	}

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			if (mode === 'minute') return finish();
			h ??= 0;
			m ??= 0;
			mode = 'minute';
			return;
		}
		const size = mode === 'hour' ? 24 : 60;
		const far = mode === 'hour' ? 3 : 5;
		const by = {
			ArrowUp: 1,
			ArrowRight: 1,
			ArrowDown: -1,
			ArrowLeft: -1,
			PageUp: far,
			PageDown: -far
		}[e.key];
		const next =
			e.key === 'Home'
				? 0
				: e.key === 'End'
					? size - 1
					: by && (now === null ? 0 : (now + by + size) % size);
		if (next === undefined) return;
		e.preventDefault();
		if (mode === 'hour') h = next;
		else m = next;
		m ??= 0;
	}

	async function turnTo(next: Mode) {
		mode = next;
		await tick();
		face?.focus({ preventScroll: true });
	}

	function setHalf(next: boolean) {
		afternoon = next;
		if (h !== null) h = (h % 12) + (next ? 12 : 0);
	}

	const ring = 'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';
	const motion = $derived(dragging ? '' : 'transition-all duration-250 ease-out');
</script>

<!-- Larger than any type the kit has otherwise: these two are the panel's
     subject and its largest targets. -->
{#snippet part(which: Mode, text: string, name: string)}
	<button
		type="button"
		aria-pressed={mode === which}
		aria-label="{name} {text}"
		class="h-[calc(var(--control)*1.6)] flex-1 rounded-md text-[2rem] leading-none tabular-nums transition-colors {ring}
		       {mode === which ? 'bg-accent text-accent-foreground' : 'bg-muted hover:text-foreground'}"
		onclick={() => turnTo(which)}>{text}</button
	>
{/snippet}

<div class="grid w-[calc(var(--control)*7)] gap-2">
	<div class="flex items-center gap-1">
		{@render part('hour', h === null ? '––' : hourText(h), kit.labels.hour())}
		<span class="text-[2rem] leading-none text-muted-foreground" aria-hidden="true">:</span>
		{@render part('minute', m === null ? '––' : two(m), kit.labels.minute())}
		{#if !rings}
			<div
				class="ml-2 grid h-[calc(var(--control)*1.6)] w-12 grid-rows-2 overflow-hidden rounded-md border border-input"
			>
				{#each halves as half, i (i)}
					{@const on = pm === (i === 1)}
					<button
						type="button"
						aria-pressed={on}
						class="text-xs font-medium transition-colors first:border-b first:border-input focus-visible:ring-inset {ring}
						       {on ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-muted'}"
						onclick={() => setHalf(i === 1)}>{half}</button
					>
				{/each}
			</div>
		{/if}
	</div>

	<div
		bind:this={face}
		role="slider"
		tabindex="0"
		data-popup-focus
		aria-label={mode === 'hour' ? kit.labels.hour() : kit.labels.minute()}
		aria-valuemin={0}
		aria-valuemax={mode === 'hour' ? 23 : 59}
		aria-valuenow={now ?? 0}
		aria-valuetext={now === null
			? kit.labels.notSet()
			: mode === 'minute' || rings
				? two(now)
				: `${hourText(now)} ${halves[now >= 12 ? 1 : 0]}`}
		class="relative size-[calc(var(--control)*7)] cursor-pointer touch-none rounded-full bg-sunk select-none {ring}"
		{onpointerdown}
		{onpointermove}
		{onpointerup}
		{onpointercancel}
		{onkeydown}
	>
		{#if now !== null}
			<!-- One arm turning about the centre with its end attached, so the end
			     travels along the ring instead of cutting across the face. -->
			<div
				class="absolute bottom-1/2 left-1/2 w-0.5 origin-bottom -translate-x-1/2 bg-primary {motion}"
				style:height="calc(var(--control) * {isInner(mode, now) ? INNER : OUTER})"
				style:rotate="{angle}turn"
			>
				<div
					class="absolute top-0 left-1/2 grid size-(--control) -translate-1/2 place-items-center rounded-full bg-primary"
				>
					{#if mode === 'minute' && now % 5}
						<div class="size-1 rounded-full bg-primary-foreground"></div>
					{/if}
				</div>
			</div>
			<div class="absolute top-1/2 left-1/2 size-2 -translate-1/2 rounded-full bg-primary"></div>
		{/if}
		<!-- Clipped, or figures growing out of view would make the panel scroll. -->
		<div class="pointer-events-none absolute inset-0 overflow-clip rounded-full" aria-hidden="true">
			{#each ['hour', 'minute'] as const as of (of)}
				<!-- One set leaves before the other comes, so they are never read as one. -->
				<div
					class="absolute inset-0 transition-all ease-out
				       {of === mode
						? 'delay-100 duration-200'
						: of === 'hour'
							? 'scale-125 opacity-0 duration-100'
							: 'scale-75 opacity-0 duration-100'}"
				>
					{#each figures[of] as f (f.at + (isInner(of, f.value) ? 1 : 0))}
						<span
							class="absolute grid size-(--control) -translate-1/2 place-items-center tabular-nums
						       {isInner(of, f.value) ? 'text-xs' : 'text-sm'}
						       {of === mode && f.value === now
								? 'text-primary-foreground'
								: isInner(of, f.value)
									? 'text-muted-foreground'
									: ''}
						       {covered(of, f.value) ? 'invisible' : ''}"
							style={place(f.at, isInner(of, f.value) ? INNER : OUTER)}>{f.text}</span
						>
					{/each}
				</div>
			{/each}
		</div>
	</div>

	<div class="flex justify-end gap-1">
		<Button variant="ghost" onclick={oncancel}>{kit.labels.cancel()}</Button>
		<Button variant="ghost" disabled={h === null} onclick={finish}>{kit.labels.ok()}</Button>
	</div>
</div>
