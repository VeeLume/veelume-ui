/** A number as text by its kind, for everything that takes a kind: a column, a chart. */
import type { Format } from './index.js';

export type FigureKind = 'number' | 'money' | 'percent' | 'change' | 'duration';

/** What a number is: `{ kind: 'money' }`, `{ unit: 'kg', digits: 1 }`. */
export type FigureUnit = { kind?: FigureKind; digits?: number; unit?: string };

export function writeFigure(value: number, { kind, digits, unit }: FigureUnit, format: Format) {
	if (kind === 'money') return format.money(value, undefined, digits);
	if (kind === 'percent') return format.percent(value, digits);
	if (kind === 'change') return format.change(value, digits);
	if (kind === 'duration') return format.duration(value);
	if (unit) return format.amount(value, unit, digits);
	return format.number(
		value,
		digits === undefined
			? undefined
			: { minimumFractionDigits: digits, maximumFractionDigits: digits }
	);
}
