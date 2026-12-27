/** Finding and arranging the options of a list. Pure, tested. */
import type { SelectOption } from './types.js';

/** Without capitals and accents, and ß as a keyboard without it writes it. */
export const fold = (text: string): string =>
	text.toLowerCase().replaceAll('ß', 'ss').normalize('NFD').replace(/\p{M}/gu, '');

/** Whether a text holds every word that was typed, in any order. */
export function holds(text: string, query: string): boolean {
	const inside = fold(text);
	return fold(query)
		.split(/\s+/)
		.every((word) => inside.includes(word));
}

/**
 * The options a query finds. Those whose code begins with it come first, so a
 * number known by heart is on top after its first digits. The name of its group finds
 * an option too, by the beginning of a word and after those that say it themselves:
 * "tom" means Tomasz, not every one of the customers.
 */
export function matching(options: readonly SelectOption[], query: string): readonly SelectOption[] {
	const q = fold(query.trim());
	if (!q) return options;
	const byCode = options.filter((o) => o.code && fold(o.code).startsWith(q));
	const others = options.filter((o) => !byCode.includes(o));
	const own = (o: SelectOption) => `${o.code ?? ''} ${o.label}`;
	const byWords = others.filter((o) => holds(own(o), q));
	const byGroup = others.filter((o) => {
		if (!o.group || byWords.includes(o)) return false;
		const names = fold(o.group).split(/[^\p{L}\p{N}]+/u);
		return q
			.split(/\s+/)
			.every((word) => holds(own(o), word) || names.some((n) => n.startsWith(word)));
	});
	return [...byCode, ...byWords, ...byGroup];
}

export type OptionGroup = { name: string; items: { option: SelectOption; index: number }[] };

/** Groups in the order of their first option, those without a group on top.
 *  `index` counts down the list as it is shown, so arrow keys never jump. */
export function grouped(options: readonly SelectOption[]): OptionGroup[] {
	const groups: { name: string; options: SelectOption[] }[] = [];
	for (const option of options) {
		const name = option.group ?? '';
		const group = groups.find((g) => g.name === name);
		if (group) group.options.push(option);
		else if (name) groups.push({ name, options: [option] });
		else groups.unshift({ name, options: [option] });
	}
	let index = 0;
	return groups.map((g) => ({
		name: g.name,
		items: g.options.map((option) => ({ option, index: index++ }))
	}));
}
