<script lang="ts" module>
	/** One line, between two rows by their keys. */
	export type RowLink = {
		from: string;
		to: string;
		/** How much goes over it, from 0 to 1: the more, the thicker. */
		weight?: number;
		/** Not settled yet. */
		open?: boolean;
	};
</script>

<script lang="ts">
	/**
	 * What belongs together in two lists beside each other, as lines between their
	 * rows. It stands between the lists and is as high as they are.
	 *
	 * A row is found by its `data-key`, so the rows of a `Surface.List` work, as long as
	 * the list is short enough to be drawn whole. A line to a row that is scrolled away
	 * ends dotted at the edge, and a button there counts those rows and goes to them.
	 *
	 * A heading that stays over a list is told by `scroll-padding-top` on that list.
	 *
	 * The lines help the eye. What they say has to be in the rows as well.
	 */
	import { untrack } from 'svelte';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import { scrollToElement } from '../scroll/index.js';

	let {
		left,
		right,
		links,
		lit = undefined,
		class: klass = ''
	}: {
		/** What scrolls on each side. */
		left: HTMLElement | null;
		right: HTMLElement | null;
		links: readonly RowLink[];
		/** The selected row, by its key, on either side: its lines stand out, and what they
		 *  lead to comes into view. Not the one under the pointer, or the lists would move
		 *  at every step of it. */
		lit?: string | null;
		class?: string;
	} = $props();

	type Path = {
		key: string;
		d: string;
		width: number;
		dash?: string;
		lit: boolean;
		opacity: number;
	};
	type Side = 'left' | 'right';
	type Hidden = { side: Side; up: boolean; count: number; nearest: HTMLElement };

	const kit = getKitContext();
	let box = $state<HTMLElement | null>(null);
	let paths = $state<Path[]>([]);
	let hidden = $state.raw<Hidden[]>([]);

	const rowsOf = (list: HTMLElement) =>
		new Map(
			[...list.querySelectorAll<HTMLElement>('[data-key]')].map((el) => [el.dataset.key!, el])
		);

	/** Where a row is met, and whether it is above or below what can be seen. */
	function meet(row: HTMLElement, list: HTMLElement, top: number) {
		const r = row.getBoundingClientRect();
		const l = list.getBoundingClientRect();
		const y = r.top + r.height / 2;
		if (y < l.top + 4) return { y: l.top + 6 - top, off: 'up' as const };
		if (y > l.bottom - 4) return { y: l.bottom - 6 - top, off: 'down' as const };
		return { y: y - top, off: null };
	}

	function draw() {
		if (!box || !left || !right) return;
		const { width: w, top } = box.getBoundingClientRect();
		const from = rowsOf(left);
		const to = rowsOf(right);
		const some = !!lit && links.some((l) => l.from === lit || l.to === lit);
		const out: Path[] = [];
		const away = new Map<string, { side: Side; up: boolean; rows: Set<HTMLElement> }>();
		const note = (side: Side, off: 'up' | 'down' | null, row: HTMLElement) => {
			if (!off) return;
			const key = `${side} ${off}`;
			const at = away.get(key) ?? { side, up: off === 'up', rows: new Set<HTMLElement>() };
			away.set(key, at);
			at.rows.add(row);
		};
		for (const link of links) {
			const a = from.get(link.from);
			const z = to.get(link.to);
			if (!a || !z) continue;
			const own = some && (link.from === lit || link.to === lit);
			const p = meet(a, left, top);
			const q = meet(z, right, top);
			if (!some || own) {
				note('left', p.off, a);
				note('right', q.off, z);
			}
			const off = p.off || q.off;
			out.push({
				key: `${link.from} ${link.to}`,
				d: `M0,${p.y}C${w / 2},${p.y} ${w / 2},${q.y} ${w},${q.y}`,
				width: 1.5 + 4.5 * Math.min(1, Math.max(0, link.weight ?? 0)),
				dash: off ? '2 5' : link.open ? '5 4' : undefined,
				lit: own,
				opacity: some ? (own ? 1 : 0.25) : off ? 0.5 : 0.9
			});
		}
		// Those that stand out last, so the others do not cross over them.
		paths = out.sort((x, y) => Number(x.lit) - Number(y.lit));
		const edge = (el: HTMLElement) => el.getBoundingClientRect().top;
		hidden = [...away.values()].map(({ side, up, rows }) => ({
			side,
			up,
			count: rows.size,
			nearest: [...rows].reduce((n, r) => (edge(r) > edge(n) === up ? r : n))
		}));
	}

	let frame = 0;
	const soon = () => {
		frame ||= requestAnimationFrame(() => {
			frame = 0;
			draw();
		});
	};
	$effect(() => {
		void [links, lit];
		soon();
	});
	$effect(() => {
		const lists = [left, right].filter((l) => l !== null);
		const sizes = new ResizeObserver(soon);
		const rows = new MutationObserver(soon);
		for (const l of lists) {
			l.addEventListener('scroll', soon, { passive: true });
			sizes.observe(l);
			rows.observe(l, { childList: true, subtree: true });
		}
		if (box) sizes.observe(box);
		return () => {
			for (const l of lists) l.removeEventListener('scroll', soon);
			sizes.disconnect();
			rows.disconnect();
			cancelAnimationFrame(frame);
			frame = 0;
		};
	});

	function reveal({ side, nearest }: Hidden) {
		const list = side === 'left' ? left : right;
		if (!list) return;
		scrollToElement(nearest, { align: 'center', within: list });
	}

	/** All of the rows if they have room together, or else the one with the most. */
	function bring(list: HTMLElement, rows: HTMLElement[], move: 'smooth' | 'jump') {
		if (!rows.length) return;
		const l = list.getBoundingClientRect();
		const at = rows.map((r) => r.getBoundingClientRect());
		const high = Math.max(...at.map((r) => r.bottom)) - Math.min(...at.map((r) => r.top));
		const aim = high <= l.height ? rows : rows.slice(0, 1);
		const away = aim.some((r) => {
			const { top, bottom } = r.getBoundingClientRect();
			return bottom <= l.top || top >= l.bottom;
		});
		scrollToElement(aim, { align: away ? 'center' : 'nearest', move, within: list });
	}
	/** The one both sides stand at. Not state, like the next: nothing is drawn from it. */
	let brought: string | null = null;
	let opened = false;
	$effect(() => {
		const key = lit;
		if (!left || !right || key === brought) return;
		brought = key ?? null;
		const move = opened ? 'smooth' : 'jump';
		opened = true;
		if (!key) return;
		const from = rowsOf(left);
		const to = rowsOf(right);
		const own = untrack(() => links)
			.filter((l) => l.from === key || l.to === key)
			.sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0));
		const rows = (side: Map<string, HTMLElement>, keys: string[]) =>
			[...new Set(keys)].flatMap((k) => side.get(k) ?? []);
		bring(left, rows(from, from.has(key) ? [key] : own.map((l) => l.from)), move);
		bring(right, rows(to, to.has(key) ? [key] : own.map((l) => l.to)), move);
	});
</script>

<div bind:this={box} class="pointer-events-none relative h-full min-w-10 {klass}">
	<svg class="absolute inset-0 size-full overflow-visible" aria-hidden="true">
		{#each paths as p (p.key)}
			<path
				d={p.d}
				fill="none"
				stroke-width={p.width}
				stroke-dasharray={p.dash}
				stroke-linecap={p.dash ? 'butt' : 'round'}
				class={p.lit ? 'stroke-primary' : 'stroke-outline'}
				opacity={p.opacity}
			/>
		{/each}
	</svg>
	{#each hidden as h (`${h.side} ${h.up}`)}
		{@const words = h.up
			? kit.labels.moreAbove({ count: h.count })
			: kit.labels.moreBelow({ count: h.count })}
		<button
			type="button"
			class="pointer-events-auto absolute flex h-6 items-center gap-0.5 rounded-full border border-border
			       bg-popover px-1.5 text-xs text-muted-foreground tabular-nums outline-none hover:text-foreground
			       focus-visible:ring-2 focus-visible:ring-ring
			       {h.side === 'left' ? 'left-0.5' : 'right-0.5'} {h.up ? 'top-1' : 'bottom-1'}"
			aria-label={words}
			data-tip={words}
			onclick={() => reveal(h)}
		>
			<Icon icon={h.up ? 'collapse' : 'expand'} />{h.count}
		</button>
	{/each}
</div>
