/** Rows that hold more rows like themselves: what is left of them, and in what order
 *  they are drawn. Pure, tested. */

/** Where a row stands among the drawn ones. */
export type Place = {
	depth: number;
	/** How many rows are right under it, of those that are left. */
	under: number;
	open: boolean;
	/** Open because something under it was searched for. It cannot be closed. */
	forced: boolean;
};

export type Node<R> = { row: R; under: Node<R>[]; forced: boolean };

type Under<R> = (row: R) => readonly R[] | undefined;

/**
 * A row stays when it fits, with everything under it, or when something under it
 * fits: then only that stays with it, in plain sight.
 */
export function narrowed<R>(
	rows: readonly R[],
	under: Under<R>,
	fits: (row: R) => boolean
): Node<R>[] {
	return rows.flatMap((row): Node<R>[] => {
		const below = under(row) ?? [];
		if (fits(row)) return [{ row, under: whole(below, under), forced: false }];
		const left = narrowed(below, under, fits);
		return left.length ? [{ row, under: left, forced: true }] : [];
	});
}

const whole = <R>(rows: readonly R[], under: Under<R>): Node<R>[] =>
	rows.map((row) => ({ row, under: whole(under(row) ?? [], under), forced: false }));

/** Every level in the same order. */
export function sorted<R>(nodes: Node<R>[], compare: (a: R, b: R) => number): Node<R>[] {
	return nodes
		.toSorted((a, b) => compare(a.row, b.row))
		.map((n) => (n.under.length ? { ...n, under: sorted(n.under, compare) } : n));
}

/** Whether the row, or anything under it, fits. */
export function anyFits<R>(row: R, under: Under<R>, fits: (row: R) => boolean): boolean {
	return fits(row) || !!under(row)?.some((r) => anyFits(r, under, fits));
}

/** The rows to draw, one below the other, and the place of each by its key. */
export function drawn<R extends { key: string }>(
	nodes: readonly Node<R>[],
	isOpen: (key: string) => boolean
): { rows: R[]; places: Map<string, Place> } {
	const rows: R[] = [];
	const places = new Map<string, Place>();
	const walk = (list: readonly Node<R>[], depth: number) => {
		for (const n of list) {
			const open = n.under.length > 0 && (n.forced || isOpen(n.row.key));
			rows.push(n.row);
			places.set(n.row.key, { depth, under: n.under.length, open, forced: n.forced });
			if (open) walk(n.under, depth + 1);
		}
	};
	walk(nodes, 0);
	return { rows, places };
}

/** Lines of a grid: as many rows side by side as fit, a heading on a line of its own. */
export function linesOf<E>(entries: readonly E[], lanes: number, alone: (e: E) => boolean): E[][] {
	const lines: E[][] = [];
	let line: E[] | null = null;
	for (const e of entries) {
		if (alone(e)) {
			lines.push([e]);
			line = null;
		} else if (line && line.length < lanes) line.push(e);
		else lines.push((line = [e]));
	}
	return lines;
}
