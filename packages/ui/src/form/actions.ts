/**
 * The record form's actions as TIERS — so a host can put them where the
 * actions rule says the forward action goes: top-right, in the bar the
 * record owns (`PageHeader`, `Settings.Page`), not at the foot of the form.
 *
 *   const fa = recordFormActions(form, kit);
 *   <PageHeader title={…}>
 *     {#snippet actions()}<Actions primary={fa.primary} secondary={fa.secondary} />{/snippet}
 *   </PageHeader>
 *   <RecordForm {form} {fields} placement="host" />
 *
 * Getters, not a snapshot: `dirty` and `saving` are read when the host renders
 * the cluster, so it re-renders with the form. Building an `Action` array
 * outside a `$derived` is exactly the freeze the `busy` docs warn about.
 */

import type { LabelBag } from '../context/labels.js';
import type { Action } from '../actions/types.js';
import type { Saveable } from './together.js';

export type RecordFormActions = {
	/** Save, saying how many changes are open. Disabled until there is one and
	 *  while another writer's change waits for a decision, busy while saving,
	 *  "Saved" once stored. */
	readonly primary: Action;
	/** Discard, only while there is a draft to drop. */
	readonly secondary: Action[];
};

/** @param options.save Names what Save does where that is more than saving: "Place order". */
export function recordFormActions(
	form: Saveable,
	kit: { labels: Pick<LabelBag, 'save' | 'saveChanges' | 'saved' | 'discard'> },
	options: { save?: string } = {}
): RecordFormActions {
	return {
		get primary(): Action {
			// The answer appears where the click was. Beside the fields it would be
			// far from the bar a host puts these in.
			if (form.saved && !form.dirty) {
				return { label: kit.labels.saved(), icon: 'done', disabled: true };
			}
			const { count } = form;
			return {
				label: options.save ?? (count ? kit.labels.saveChanges({ count }) : kit.labels.save()),
				// On a phone the count would push out the verb, which often stands last.
				short: options.save ?? kit.labels.save(),
				onclick: () => void form.submit(),
				disabled: !form.dirty || form.undecided.length > 0,
				busy: form.saving
			};
		},
		get secondary(): Action[] {
			return form.dirty && !form.saving
				? [{ label: kit.labels.discard(), icon: 'undo', onclick: () => form.reset() }]
				: [];
		}
	};
}
