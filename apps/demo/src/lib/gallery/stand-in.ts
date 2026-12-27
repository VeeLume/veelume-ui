/** Stand-ins for a backend, so the form pages behave as in an app. */
import type { SelectOption } from '@veelume/ui';

export const wait = (ms = 600) => new Promise<void>((r) => setTimeout(r, ms));

export const materials: SelectOption[] = [
	{ value: 'oak', code: '1010', label: 'Oak, planed', group: 'Boards', detail: '34 m' },
	{ value: 'ash', code: '1020', label: 'Ash, planed', group: 'Boards', detail: '12 m' },
	{ value: 'beech', code: '1030', label: 'Beech, steamed', group: 'Boards', detail: '0 m' },
	{
		value: 'larch',
		code: '1045',
		label: 'Larch for outdoors, oiled on both sides and sorted by hand',
		group: 'Boards',
		detail: '8 m'
	},
	{ value: 'screw', code: '2210', label: 'Wood screws 4 × 40', group: 'Fittings', detail: '1,200' },
	{ value: 'hinge', code: '2340', label: 'Hinge, brass', group: 'Fittings', detail: '46' },
	{ value: 'glue', code: '3100', label: 'Wood glue', group: 'Surfaces', detail: '9 l' },
	{ value: 'oil', code: '3120', label: 'Hard wax oil', group: 'Surfaces', detail: '4 l' }
];

const towns = [
	['20095', 'Hamburg'],
	['10115', 'Berlin'],
	['50667', 'Köln'],
	['80331', 'München'],
	['24103', 'Kiel'],
	['28195', 'Bremen'],
	['20457', 'Hamburg Hafencity'],
	['21073', 'Hamburg Harburg']
];

/** As a server would answer: late, and only with what fits. "x" makes it fail. */
export async function findTowns(query: string): Promise<SelectOption[]> {
	await wait(500);
	if (query.toLowerCase() === 'xx') throw new Error('The server did not answer.');
	const q = query.toLowerCase();
	return towns
		.filter(([code, name]) => code.startsWith(q) || name.toLowerCase().includes(q))
		.map(([code, name]) => ({ value: code, code, label: name }));
}

/** The list with the one that fits standing at `to`, as a server would store it. */
export function moved<T>(list: readonly T[], fits: (item: T) => boolean, to: number): T[] {
	const next = list.slice();
	next.splice(to, 0, ...next.splice(next.findIndex(fits), 1));
	return next;
}
