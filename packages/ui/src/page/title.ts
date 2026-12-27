/**
 * The document's title: what a screen reader says first on a new page, and what the
 * browser's tab and history show. The most particular one wins: an open record's name,
 * else the page's, else the section's.
 */
type Entry = { rank: number; text: string };

const entries: Entry[] = [];

function apply(): void {
	const best = entries.reduce<Entry | null>((a, b) => (a && a.rank > b.rank ? a : b), null);
	if (best) document.title = best.text;
}

/** Call it in an effect and return what it returns. */
export function nameDocument(text: string, rank: number): () => void {
	const entry = { rank, text };
	entries.push(entry);
	apply();
	return () => {
		entries.splice(entries.indexOf(entry), 1);
		apply();
	};
}
