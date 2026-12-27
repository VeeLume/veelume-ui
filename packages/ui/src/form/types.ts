/**
 * Field descriptors for the record form.
 *
 * Supplied by the CALLER, not by a backend. connect-neo's editor is driven by a
 * server-published field registry, and that is genuinely good — but it requires
 * a backend built to publish one, which TrailBase will not and a local-SQLite
 * app would have to invent. So the registry variant is a companion that simply
 * produces this list from the server; the list itself is the contract.
 */

import type { Icon, StatusTone } from '../theme/types.js';

export type FieldKind =
	| 'text'
	| 'textarea'
	| 'number'
	| 'select'
	/** A handful of values that all stay in sight. */
	| 'segmented'
	/** A value found by typing, in a held list or on a server. */
	| 'combobox'
	| 'boolean'
	| 'date'
	| 'time'
	| 'display'
	| 'reference';

export type SelectOption = {
	value: string;
	label: string;
	/** `Segmented`: before the label, or alone where the control is `iconsOnly`. */
	icon?: Icon;
	/**
	 * `Combobox`: the number or short name people know it by, in a column before
	 * the label. Typing its beginning puts the option on top.
	 */
	code?: string;
	/**
	 * `Segmented`: the selected option renders in this tone instead of the
	 * filled primary — for options that MEAN something (a participant's
	 * pending / accepted / declined), where the colour is the message and a
	 * uniform highlight would drop it. `Select`: the colour of the option's
	 * `meter`.
	 */
	tone?: StatusTone;
	/**
	 * `Select` and `Combobox`: the header this option sits under. Groups keep the
	 * order of their first option; ungrouped options come first. A
	 * `Segmented` ignores it.
	 */
	group?: string;
	/**
	 * `Select` and `Combobox`: something short at the option's end (a count, a
	 * score, a town), right-aligned so a column of them reads down. The trigger
	 * shows the label alone.
	 */
	detail?: string;
	/**
	 * `Select` only: a 0–1 bar before the `detail`, for options a score
	 * ranks — how each choice fares, read before picking it. Coloured by
	 * `tone` (primary when unset).
	 */
	meter?: number;
};

/**
 * What a `reference` field points into: another collection's records, picked
 * from a `PickerDialog`. The record stores the picked item's KEY; the form
 * shows its label. `items` is a getter so a lazily loading collection stays
 * live — a descriptor is usually built once, and `() => customers.all` is
 * what keeps the picker current when the set arrives later.
 *
 * Two forms in stibu (a gift card's customer, a voucher's assigned customer)
 * composed exactly this beside the form before it became a kind.
 */
export type ReferenceSpec<I> = {
	items: () => readonly I[];
	key: (item: I) => string;
	label: (item: I) => string;
	/** Second line under the label in the picker. */
	detail?: (item: I) => string | null | undefined;
	/** What the picker's search matches. Defaults to the label. */
	searchIn?: (item: I) => (string | null | undefined)[];
	/** The picker dialog's title. Defaults to the field label. */
	title?: string;
	/** Shown while nothing is picked. */
	placeholder?: string;
};

/** Where a combobox finds what the app does not hold. */
export type LookupSpec<T> = {
	search: (query: string) => Promise<readonly SelectOption[]>;
	/** The stored value in words, before anything was searched. */
	shown: (record: T) => string | null | undefined;
	placeholder?: string;
};

export type FieldSpec<T> = {
	/** Key on the record. Also the form control's id. */
	name: keyof T & string;
	label: string;
	kind: FieldKind;
	/** Groups fields under a heading. Order of first appearance wins, which is
	 *  the same rule connect-neo's registry uses. */
	section?: string;
	hint?: string;
	/** Or per record: the first row of a list whose lower end is fixed. */
	readonly?: boolean | ((record: T) => boolean);
	/** Says "Optional" beside the label. The others are never marked. */
	optional?: boolean;
	/** Two halves that follow each other stand side by side where there is room.
	 *  For short pairs: a postcode and a town, a start and an end. */
	half?: boolean;
	/** What the value is counted in, at the field's end: `kg`, `days`. */
	unit?: string;
	/**
	 * `text` and `number`: what applies while the field is empty, taken from
	 * somewhere else. Shown faint in the empty field.
	 */
	inherited?: (record: T) => string | number | null | undefined;
	/**
	 * `text` and `number`: what the app works out itself while nothing is stored
	 * (null). It fills the field with a "Calculated" badge beside it. Typing
	 * replaces it, and "Use calculated" stores null again.
	 */
	calculated?: (record: T) => string | number | null | undefined;
	/** `text` only — the `<input type>`, which is what picks the phone's
	 *  keyboard (`email`, `tel`, `url`). Defaults to `text`. */
	inputType?: 'text' | 'email' | 'url' | 'tel' | 'password';
	/** `select`, `segmented` and `combobox`. */
	options?: readonly SelectOption[];
	/** `combobox` over a server instead of `options`. */
	lookup?: LookupSpec<T>;
	/** `number` only — passed to `Intl.NumberFormat`, so currency works. */
	format?: Intl.NumberFormatOptions;
	/** `number` only — the stored value is `displayed * scale`. Lets a cents
	 *  column present as euros without the record shape lying about units. */
	scale?: number;
	/** `display` only — render a stored value as text. */
	render?: (record: T) => string;
	/**
	 * `reference` only — the collection the field points into. The item type
	 * is the reference's own business (the record only stores its key), so it
	 * is existential here; `key`/`label` are typed against it at the call site.
	 */
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	reference?: ReferenceSpec<any>;
};

/** What a row of `EditableRows` shows where its columns have no room. */
export type RowLine = { title?: string; subtitle?: string; trailing?: string };

/** A row still to be added in `EditableRows`. */
export type NewRow<T> = {
	/** On the button: "Add a class". */
	label: string;
	/** What a new row starts with. Its own key is not needed yet. */
	empty: () => T;
	/** Stores it. Return the stored row, so it can be pointed out in its place. */
	save: (row: T) => Promise<T | void>;
};

export const isReadonly = <T>(field: FieldSpec<T>, record: T): boolean =>
	typeof field.readonly === 'function' ? field.readonly(record) : !!field.readonly;

export type FormSection<T> = { name: string; fields: FieldSpec<T>[] };

/** Sections in descriptor order — the descriptor IS the layout, so the form
 *  never carries its own idea of how a record is arranged. */
export function sectionsOf<T>(fields: FieldSpec<T>[]): FormSection<T>[] {
	const out: FormSection<T>[] = [];
	for (const f of fields) {
		const name = f.section ?? '';
		const last = out.at(-1);
		if (last && last.name === name) last.fields.push(f);
		else {
			// Non-adjacent fields of the same section still merge, so section order
			// is fixed by where each section FIRST appears.
			const existing = out.find((s) => s.name === name);
			if (existing) existing.fields.push(f);
			else out.push({ name, fields: [f] });
		}
	}
	return out;
}
