/**
 * Record form state: draft, checks, save. Logic only, so L1.
 *
 * The draft holds ONLY changed fields, which is what makes a `patch` backend
 * send a genuine patch and lets `write-diverged` compare exactly the fields the
 * reader meant to change.
 *
 * A form saves in one of two ways, by how its data is stored, never both:
 *
 *   together    changes collect until Save. For a record the backend stores as
 *               one whole: an order, a plan.
 *   as-you-go   each value is stored when its field is left. For values stored
 *               one by one: settings, a single amount.
 *
 * Nothing typed is ever lost to a failure: the draft stays until it is stored
 * or the reader drops it.
 */

import type { KitError } from '../collection/types.js';
import { asKitError } from '../state/types.js';
import {
	changedMeanwhile,
	problemOf,
	problemsOf,
	same,
	unsavedStore,
	without,
	type Checks,
	type Problems
} from './draft.js';

export type Saves = 'together' | 'as-you-go';

export type RecordFormIO<T> = {
	/** The record being edited, or undefined while it loads. */
	record: () => T | undefined;
	/** Persist the changed fields. Usually `collection.save(key, patch)`. As you
	 *  go it gets one field at a time, one after another. */
	save: (patch: Partial<T>) => Promise<unknown>;
	saves?: Saves;
	/**
	 * What a value has to be. Asked when a field is left and again on save, never
	 * while a value is first typed.
	 */
	checks?: Checks<T>;
	/**
	 * Keeps unsaved changes on this device under this name, so they are back after
	 * the window was closed. Name the record: `order-1042`.
	 */
	keep?: string;
};

/** What happened to one field's value, where fields are saved as you go. */
export type FieldMark =
	{ state: 'saving' } | { state: 'saved' } | { state: 'failed'; error: KitError };

export function createRecordForm<T extends Record<string, unknown>>(io: RecordFormIO<T>) {
	type Name = keyof T & string;
	const asYouGo = io.saves === 'as-you-go';
	const kept = io.keep ? unsavedStore(io.keep) : null;
	const start = kept?.read() ?? null;

	let draft = $state.raw<Record<string, unknown>>(start?.draft ?? {});
	/** Per changed field, the stored values the reader has seen or written. */
	let known = $state.raw<Record<string, unknown[]>>(start?.known ?? {});
	/** What the backend says somebody else stored, which `record` may not show. */
	let reported = $state.raw<Record<string, unknown>>({});
	let faults = $state.raw<Problems>({});
	/** Fields whose text is no value at all, as "12,5,3" is no number. */
	let unreadable = $state.raw<Problems>({});
	let marks = $state.raw<Record<string, FieldMark>>({});
	let sending = $state(false);
	let failure = $state.raw<KitError | null>(null);
	let saved = $state(false);
	let restored = $state(!!start);
	let refusals = $state(0);
	let resets = $state(0);

	const record = $derived(io.record());
	/** What the form shows: the record with the draft laid over it. */
	const value = $derived({ ...(record ?? ({} as T)), ...draft } as T);
	const inFlight = (name: string) => sending || marks[name]?.state === 'saving';
	const changed = $derived(
		// While a save runs the record may already show the new value.
		Object.keys(draft).filter((n) => !record || inFlight(n) || !same(record[n], draft[n]))
	);
	const problems = $derived<Problems>({ ...faults, ...unreadable });
	const theirs = $derived.by(() => {
		const live = record ? changedMeanwhile({ draft, known }, record) : {};
		for (const n of Object.keys(live)) if (inFlight(n)) delete live[n];
		return { ...live, ...reported };
	});
	const undecided = $derived(Object.keys(theirs) as Name[]);
	const saving = $derived(sending || Object.values(marks).some((m) => m.state === 'saving'));

	function remember(): void {
		kept?.write(Object.keys(draft).length ? { draft, known } : null);
	}
	function drop(name: string): void {
		draft = without(draft, name);
		known = without(known, name);
		reported = without(reported, name);
		remember();
	}
	/** `sent` is stored. What was typed since then stays a change. */
	function settle(name: string, sent: unknown): void {
		if (same(draft[name], sent)) drop(name);
		else {
			known = { ...known, [name]: [...(known[name] ?? []), sent] };
			remember();
		}
	}
	function check(name: string): void {
		const wrong = problemOf(io.checks, name, value);
		faults = wrong ? { ...faults, [name]: wrong } : without(faults, name);
	}
	/** Only fields the reader changed: the rest needs no decision. */
	function report(error: KitError): void {
		if (error.kind === 'write-diverged') {
			for (const n of error.diverged) {
				if (n in draft) reported = { ...reported, [n]: error.returned[n] };
			}
		}
		if (error.kind === 'validation' && error.fields) faults = { ...faults, ...error.fields };
	}

	// ── as you go: one field at a time ────────────────────────────────────────
	// One after another, because a backend that replaces the whole record would
	// lose the first of two that overlap.
	let queue: Promise<unknown> = Promise.resolve();
	const running = new Map<string, Promise<boolean>>();
	const leftAgain = new Set<string>();

	function put(name: string): Promise<boolean> {
		const now = running.get(name);
		if (now) {
			leftAgain.add(name);
			return now;
		}
		const run = write(name).finally(() => running.delete(name));
		running.set(name, run);
		return run;
	}
	async function write(name: string): Promise<boolean> {
		do {
			leftAgain.delete(name);
			if (!(name in draft)) break;
			if (problems[name] || name in theirs) return false;
			const sent = draft[name];
			marks = { ...marks, [name]: { state: 'saving' } };
			const mine = queue.then(() => io.save({ [name]: sent } as Partial<T>));
			queue = mine.catch(() => {});
			try {
				await mine;
			} catch (e) {
				const error = asKitError(e);
				report(error);
				marks = { ...marks, [name]: { state: 'failed', error } };
				return false;
			}
			settle(name, sent);
			marks = name in draft ? without(marks, name) : { ...marks, [name]: { state: 'saved' } };
		} while (leftAgain.has(name));
		return !(name in draft);
	}

	return {
		get value() {
			return value;
		},
		get record() {
			return record;
		},
		get asYouGo() {
			return asYouGo;
		},
		get dirty() {
			return changed.length > 0 || Object.keys(unreadable).length > 0;
		},
		/** How many fields differ from what is stored. */
		get count() {
			return new Set([...changed, ...Object.keys(unreadable)]).size;
		},
		get saving() {
			return saving;
		},
		/** Why the last save of the whole form failed. */
		get error() {
			return failure?.kind === 'write-diverged' && !undecided.length ? null : failure;
		},
		/** From a successful save until the next edit. */
		get saved() {
			return saved;
		},
		/** The form began with changes kept from an earlier visit. */
		get restored() {
			return restored && changed.length > 0;
		},
		/** What is wrong, by field. */
		get problems() {
			return problems;
		},
		/** Goes up when a save was refused before it was sent, so a view can lead
		 *  the reader to the first field that needs them. */
		get refusals() {
			return refusals;
		},
		/** Goes up when something was put back, so a field forgets text it kept. */
		get resets() {
			return resets;
		},
		/** As you go: what happened to this field's value. */
		mark(name: keyof T): FieldMark | undefined {
			return marks[name as string];
		},
		/**
		 * Fields another writer changed while this draft was open, until the
		 * reader picks a side with `useTheirs` or `keepMine`. Saving waits for
		 * that, so nobody's value is overwritten unseen.
		 */
		get undecided() {
			return undecided;
		},
		/** The other writer's value of an undecided field. */
		theirs<K extends keyof T>(name: K): T[K] | undefined {
			return theirs[name as string] as T[K] | undefined;
		},
		/** Drops the draft of this field, which leaves the stored value. */
		useTheirs(name: keyof T): void {
			drop(name as string);
			marks = without(marks, name);
		},
		/** Keeps the draft; the next save writes it over theirs. */
		keepMine(name: keyof T): void {
			const n = name as string;
			known = { ...known, [n]: [...(known[n] ?? []), theirs[n], record?.[n]] };
			reported = without(reported, n);
			remember();
			if (asYouGo) void put(n);
		},
		get patch() {
			return Object.fromEntries(changed.map((n) => [n, draft[n]])) as Partial<T>;
		},

		set<K extends keyof T>(name: K, next: T[K]): void {
			const n = name as string;
			// Setting a field back to its stored value un-dirties it, so "save"
			// cannot be armed by a round trip that changed nothing.
			if (record && !inFlight(n) && same(record[name], next)) drop(n);
			else {
				if (!(n in draft)) known = { ...known, [n]: record ? [record[name]] : [] };
				draft = { ...draft, [n]: next };
				remember();
			}
			unreadable = without(unreadable, n);
			// Once something is wrong, each change says whether it still is.
			if (n in faults) check(n);
			saved = false;
			if (!inFlight(n)) marks = without(marks, n);
			// Typing answers a failed save, not somebody else's change: merging
			// the two values by hand needs theirs in sight.
			if (failure?.kind !== 'write-diverged') failure = null;
		},

		/** What was typed is no value. The stored one stays, and saving waits. */
		cannotRead(name: keyof T, why: string): void {
			unreadable = { ...unreadable, [name]: why };
			saved = false;
		},

		/** The reader is done with a field: checks it, and as you go stores it. */
		leave(name: keyof T): void {
			const n = name as string;
			// An empty field that was only passed through is not a mistake yet.
			if (n in draft || n in faults) check(n);
			if (asYouGo) void put(n);
		},

		/** Puts one field back to what is stored. */
		revert(name: keyof T): void {
			const n = name as string;
			drop(n);
			faults = without(faults, n);
			unreadable = without(unreadable, n);
			if (!inFlight(n)) marks = without(marks, n);
			resets++;
		},

		reset(): void {
			draft = {};
			known = {};
			reported = {};
			faults = {};
			unreadable = {};
			marks = {};
			failure = null;
			saved = false;
			restored = false;
			resets++;
			remember();
		},

		/** Whether everything is stored now. */
		async submit(): Promise<boolean> {
			if (sending || (!changed.length && !Object.keys(unreadable).length)) return false;
			faults = problemsOf(io.checks, value);
			if (Object.keys(problems).length || undecided.length) {
				refusals++;
				return false;
			}
			if (asYouGo) {
				const stored = await Promise.all(changed.map(put));
				if (stored.every(Boolean)) return true;
				refusals++;
				return false;
			}
			sending = true;
			failure = null;
			const sent = Object.fromEntries(changed.map((n) => [n, draft[n]]));
			try {
				await io.save(sent as Partial<T>);
				for (const n in sent) settle(n, sent[n]);
				saved = !Object.keys(draft).length;
				restored = false;
				return true;
			} catch (e) {
				// `write-diverged` arrives here like any other failure, but the cache
				// already holds the server's value, so clearing the draft would erase
				// what the reader meant before they have seen what happened to it.
				failure = asKitError(e);
				report(failure);
				return false;
			} finally {
				sending = false;
			}
		}
	};
}

export type RecordForm<T extends Record<string, unknown>> = ReturnType<typeof createRecordForm<T>>;
