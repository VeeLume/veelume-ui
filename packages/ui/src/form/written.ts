/** A field's value as text, where it is read and not edited. */

import type { LabelBag } from '../context/labels.js';
import type { Format } from '../format/index.js';
import { showNumber } from './number.js';
import type { FieldSpec } from './types.js';

type Kit = {
	formattingLocale: string;
	labels: Pick<LabelBag, 'yes' | 'no'>;
	format: Pick<Format, 'date'>;
};

/** Null when there is nothing to read. What applies meanwhile, inherited or
 *  worked out, is a value like any other here. */
export function written<T>(field: FieldSpec<T>, record: T, kit: Kit): string | null {
	const stored = record[field.name] as unknown;
	const empty = stored == null || stored === '';
	if (field.kind === 'display' && field.render) return field.render(record) || null;
	if (field.kind === 'boolean') return stored ? kit.labels.yes() : kit.labels.no();

	const value = empty ? (field.calculated?.(record) ?? field.inherited?.(record)) : stored;
	if (value == null || value === '') return null;
	const unit = field.unit ? ` ${field.unit}` : '';
	switch (field.kind) {
		case 'number':
			return showNumber(Number(value), kit.formattingLocale, field) + unit;
		case 'date':
			return kit.format.date(String(value));
		case 'combobox':
			if (field.lookup) return field.lookup.shown(record) || String(value);
		// falls through
		case 'select':
		case 'segmented':
			return field.options?.find((o) => o.value === String(value))?.label ?? String(value);
		case 'reference': {
			const item = field.reference?.items().find((i) => field.reference!.key(i) === String(value));
			return item === undefined ? String(value) : field.reference!.label(item);
		}
		default:
			return String(value) + unit;
	}
}
