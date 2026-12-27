/** What a form knows about its fields apart from Svelte. Pure, tested. */

/** Says what is wrong with a value and what would be right, or nothing. */
export type Checks<T> = {
	// Named fields only: a record typed with an index would make every value `unknown`.
	[K in keyof T as string extends K ? never : K]?: (
		value: T[K],
		record: T
	) => string | null | undefined;
};

/** The same for a form, which knows its fields by name alone. */
type AnyCheck<T> = Record<
	string,
	((value: unknown, record: T) => string | null | undefined) | undefined
>;

/** What is wrong with one field, if anything. */
export const problemOf = <T>(checks: Checks<T> | undefined, name: string, record: T) =>
	(checks as AnyCheck<T> | undefined)?.[name]?.((record as Record<string, unknown>)[name], record);

export type Problems = Record<string, string>;

/** Whether two field values are the same, so an array read again is no change. */
export function same(a: unknown, b: unknown): boolean {
	if (Object.is(a, b)) return true;
	if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
	return JSON.stringify(a) === JSON.stringify(b);
}

/** Everything wrong with a record, by field. */
export function problemsOf<T>(checks: Checks<T> | undefined, record: T): Problems {
	const out: Problems = {};
	for (const name in checks) {
		const wrong = problemOf(checks, name, record);
		if (wrong) out[name] = wrong;
	}
	return out;
}

/** An object without one of its keys. */
export function without<T extends object>(from: T, name: PropertyKey): T {
	if (!(name in from)) return from;
	const rest = { ...from };
	delete rest[name as keyof T];
	return rest;
}

/**
 * Unsaved changes, and per field the stored values they were made against. A
 * stored value that is none of those came from somebody else.
 */
export type Unsaved = {
	draft: Record<string, unknown>;
	known: Record<string, unknown[]>;
};

/**
 * What somebody else stored in fields this draft changes. A value the draft
 * already agrees with needs no decision.
 */
export function changedMeanwhile(
	{ draft, known }: Unsaved,
	record: Record<string, unknown>
): Record<string, unknown> {
	const out: Record<string, unknown> = {};
	for (const name in draft) {
		const now = record[name];
		if (same(now, draft[name])) continue;
		if (!(known[name] ?? []).some((v) => same(v, now))) out[name] = now;
	}
	return out;
}

const PREFIX = 'vk-unsaved:';

function isUnsaved(v: unknown): v is Unsaved {
	const isObject = (x: unknown) => typeof x === 'object' && x !== null && !Array.isArray(x);
	if (!isObject(v)) return false;
	const { draft, known } = v as Unsaved;
	return isObject(draft) && isObject(known) && Object.values(known).every(Array.isArray);
}

/** Keeps unsaved changes on this device, so a closed window loses nothing. */
export function unsavedStore(key: string): {
	read(): Unsaved | null;
	write(unsaved: Unsaved | null): void;
} {
	const at = PREFIX + key;
	return {
		read() {
			try {
				const found: unknown = JSON.parse(localStorage.getItem(at) ?? 'null');
				return isUnsaved(found) && Object.keys(found.draft).length ? found : null;
			} catch {
				return null;
			}
		},
		write(unsaved) {
			try {
				if (unsaved) localStorage.setItem(at, JSON.stringify(unsaved));
				else localStorage.removeItem(at);
			} catch {
				// Full or switched off: the form still works, it just cannot remember.
			}
		}
	};
}
