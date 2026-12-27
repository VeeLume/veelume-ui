/** Which of the files somebody brought are taken, and why the others are not. */

export type FileRules = {
	/** As the browser's file field takes it: `.pdf,.docx,image/*`. */
	accept?: string;
	/** Off for one file at a time. */
	multiple?: boolean;
	/** The most one file may have, in bytes. */
	most?: number;
};

export type Refusal = 'folder' | 'kind' | 'size' | 'count';
export type RefusedFile = { name: string; why: Refusal };

type FileLike = { name: string; type: string; size: number };

const tokens = (accept = '') =>
	accept
		.split(',')
		.map((t) => t.trim().toLowerCase())
		.filter(Boolean);

function fits(file: FileLike, accept?: string): boolean {
	const wanted = tokens(accept);
	const name = file.name.toLowerCase();
	const type = file.type.toLowerCase();
	return (
		!wanted.length ||
		wanted.some((t) =>
			t.startsWith('.')
				? name.endsWith(t)
				: t.endsWith('/*')
					? type.startsWith(t.slice(0, -1))
					: type === t
		)
	);
}

/**
 * The browser checks nothing that is dropped, and what it offers to pick from can be
 * switched to all files, so both ways come through here.
 */
export function sortFiles<F extends FileLike>(
	files: readonly F[],
	{ accept, multiple = true, most }: FileRules,
	folders: ReadonlySet<F> = new Set()
): { taken: F[]; refused: RefusedFile[] } {
	const taken: F[] = [];
	const refused: RefusedFile[] = [];
	for (const file of files) {
		const why: Refusal | undefined = folders.has(file)
			? 'folder'
			: !fits(file, accept)
				? 'kind'
				: most !== undefined && file.size > most
					? 'size'
					: !multiple && taken.length
						? 'count'
						: undefined;
		if (why) refused.push({ name: file.name, why });
		else taken.push(file);
	}
	return { taken, refused };
}

export type FileGroup = 'image' | 'audio' | 'video' | 'text';

/** What `accept` names, for a sentence: endings as they are written, groups by their word. */
export function kindsOf(accept: string | undefined, word: (group: FileGroup) => string): string[] {
	return [
		...new Set(
			tokens(accept).map((t) =>
				t.startsWith('.')
					? t.slice(1).toUpperCase()
					: t.endsWith('/*')
						? word(t.slice(0, -2) as FileGroup)
						: t.slice(t.indexOf('/') + 1).toUpperCase()
			)
		)
	];
}
