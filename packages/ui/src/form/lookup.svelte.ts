/**
 * Asks a server for what is being typed: after a pause, and only the answer to
 * the latest question counts. The last hits stay while the next are fetched.
 */
export type Lookup<R> = {
	readonly hits: readonly R[];
	/** `waiting`: fewer letters than a search needs. */
	readonly state: 'waiting' | 'searching' | 'found' | 'failed';
	ask(query: string): void;
	retry(): void;
	/** Forgets the question, as when the list closes. */
	stop(): void;
};

export function createLookup<R>(
	search: (query: string) => Promise<readonly R[]>,
	{ from = 2, pause = 250 }: { from?: number; pause?: number } = {}
): Lookup<R> {
	let hits = $state.raw<readonly R[]>([]);
	let state = $state<Lookup<R>['state']>('waiting');
	let asked = 0;
	let last = '';
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function run(query: string): Promise<void> {
		const mine = ++asked;
		state = 'searching';
		try {
			const found = await search(query);
			if (mine !== asked) return;
			hits = found;
			state = 'found';
		} catch {
			if (mine !== asked) return;
			hits = [];
			state = 'failed';
		}
	}

	return {
		get hits() {
			return hits;
		},
		get state() {
			return state;
		},
		ask(query) {
			clearTimeout(timer);
			last = query.trim();
			if (last.length < from) {
				asked++;
				hits = [];
				state = 'waiting';
				return;
			}
			state = 'searching';
			timer = setTimeout(() => void run(last), pause);
		},
		retry() {
			void run(last);
		},
		stop() {
			clearTimeout(timer);
			asked++;
			hits = [];
			state = 'waiting';
		}
	};
}
