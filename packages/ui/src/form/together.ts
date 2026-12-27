/** Several forms behind one Save. Pure, tested. */

/** What a Save button and the question on leaving need to know of a form. */
export type Saveable = {
	readonly dirty: boolean;
	/** How many fields differ from what is stored. */
	readonly count: number;
	readonly saving: boolean;
	readonly saved: boolean;
	/** Fields that wait for the reader to decide between two values. */
	readonly undecided: readonly string[];
	/** Whether everything is stored now. */
	submit(): Promise<boolean>;
	reset(): void;
};

/**
 * One Save for several forms. They are saved in order and stop at the first
 * that is refused, so put what the others point at first.
 */
export function joinForms(forms: () => readonly Saveable[]): Saveable {
	const some = (is: (f: Saveable) => boolean) => forms().some(is);
	return {
		get dirty() {
			return some((f) => f.dirty);
		},
		get count() {
			return forms().reduce((sum, f) => sum + f.count, 0);
		},
		get saving() {
			return some((f) => f.saving);
		},
		get saved() {
			return !some((f) => f.dirty) && some((f) => f.saved);
		},
		get undecided() {
			return forms().flatMap((f) => f.undecided);
		},
		async submit() {
			for (const f of forms()) {
				if (f.dirty && !(await f.submit())) return false;
			}
			return true;
		},
		reset() {
			for (const f of forms()) f.reset();
		}
	};
}
