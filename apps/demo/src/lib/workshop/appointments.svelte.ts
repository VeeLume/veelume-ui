/** The appointments behind the kit's collection, and what can be done with one. */
import { createCollection, type Action } from '@veelume/ui';
import { blankAppointment, seedAppointments, titleOf, type Appointment } from './appointments';
import { dayFromNow, seed } from './orders';
import { root, wait } from './store.svelte';

const stored = new Map(seedAppointments(seed()).map((a) => [a.id, a]));

export const appointments = createCollection<Appointment, string>({
	keyOf: (a) => a.id,
	fetchAll: async () => {
		await wait(500);
		return [...stored.values()];
	},
	write: {
		semantics: 'patch',
		save: async (id, patch) => {
			await wait();
			const next = { ...stored.get(id)!, ...patch };
			stored.set(id, next);
			return next;
		},
		create: async (body) => {
			await wait();
			const id = String(Math.max(...[...stored.keys()].map(Number)) + 1);
			const made: Appointment = { ...blankAppointment(), ...body, id };
			stored.set(id, made);
			return made;
		}
	}
});

export const appointmentHref = (id: string, search = '') =>
	`${root}/planning/appointments/${id}${search}`;

/** What is due with it, if anything is, and everything else.
 *  @param move opens the question when it should be instead. */
export function appointmentActions(
	a: Appointment,
	{ gone, move }: { gone: (id: string) => void; move: (a: Appointment) => void }
): { next?: Action; further: Action[] } {
	/** An undo may come when it is gone. */
	const set = (patch: Partial<Appointment>) =>
		stored.has(a.id) ? appointments.save(a.id, patch) : undefined;
	const moving: Action = { label: 'Move it', icon: 'calendar', onclick: () => move(a) };
	const took: Action = {
		label: 'It took place',
		icon: 'done',
		guard: { undone: `${titleOf(a)} took place`, undo: () => void set({ done: false }) },
		onclick: () => set({ done: true })
	};
	const next = a.off || a.done ? undefined : a.day <= dayFromNow(0) ? took : moving;
	return {
		next,
		further: [
			...(next === took ? [moving] : []),
			a.off
				? { label: 'It takes place after all', icon: 'undo', onclick: () => set({ off: false }) }
				: ({
						label: 'Call it off',
						icon: 'stop',
						disabled: a.done,
						title: a.done ? 'It has taken place' : undefined,
						guard: { undone: `${titleOf(a)} called off`, undo: () => void set({ off: false }) },
						onclick: () => set({ off: true })
					} satisfies Action),
			{
				label: 'Delete',
				icon: 'delete',
				destructive: true,
				guard: {
					ask: `Delete ${titleOf(a)}?`,
					because: 'If it only does not take place, call it off. Then it stays in the list.'
				},
				onclick: async () => {
					await wait();
					stored.delete(a.id);
					appointments.discard(a.id);
					gone(a.id);
				}
			}
		]
	};
}
