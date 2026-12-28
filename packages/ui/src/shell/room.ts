/** Beside a caption in the bottom bar, and once more at the ends of the bar. */
const BESIDE = 4;

/** What a caption takes at most, in em. Set in semibold, as the lit one is: about half an
 *  em a letter, and a little more for the capital. */
const wide = (label: string) => 0.4 + 0.5 * label.length;

/**
 * The bottom bar's captions, sized so that each is whole. Every slot is equally wide
 * until a long word needs more ("Bestellungen"); the others then share the rest. Only
 * when all the words together do not fit do they get smaller.
 *
 * Counted, not measured: the slots must not move when another one lights up.
 */
export function captions(labels: readonly string[]): { size: string; room: string[] } {
	const all = labels.reduce((sum, label) => sum + wide(label), 0);
	const beside = 2 * BESIDE;
	return {
		size: `min(var(--type-caption), (100cqi - ${(labels.length + 1) * beside}px) / ${all.toFixed(1)})`,
		room: labels.map((label) => `calc(${wide(label).toFixed(1)}em + ${beside}px)`)
	};
}
