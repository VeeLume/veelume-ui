/** What a caption takes, in em. Set in semibold, as the lit one is, and measured on long
 *  words: "Bestellungen" has 5.9. */
const wide = (label: string) => 0.2 + 0.48 * label.length;

/**
 * The size of the bottom bar's captions, one for all: the usual one, or what the longest
 * of them needs to be whole in its slot. The slots stay equally wide, so that the icons
 * stand at even distances and the hero in the middle.
 *
 * Counted, not measured: nothing may move when another one lights up.
 */
export function captionSize(labels: readonly string[]): string {
	const widest = Math.max(0, ...labels.map(wide));
	return `min(var(--type-caption), 100cqi / ${labels.length} / ${widest.toFixed(2)})`;
}
