/**
 * Whether the app can reach what it works with.
 *
 * It starts with the browser's own answer, which only knows about the network
 * card. An app that knows better (its server stopped answering, its backend
 * lost the link) says so with `set`, and `set(null)` hands it back.
 */
let network = $state(typeof navigator === 'undefined' || navigator.onLine !== false);
let told = $state<boolean | null>(null);

if (typeof window !== 'undefined') {
	window.addEventListener('online', () => (network = true));
	window.addEventListener('offline', () => (network = false));
}

export const connection = {
	get online(): boolean {
		return told ?? network;
	},
	set(online: boolean | null) {
		told = online;
	}
};
