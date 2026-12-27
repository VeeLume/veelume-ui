/** An offer to take something back: it ends once, one way or the other. */
export type Offer = {
	/** Takes it back. */
	undo: () => void;
	/** Lets it stand. */
	close: () => void;
};

export function createOffer({ undo, done }: { undo: () => void; done?: () => void }): Offer {
	let open = true;
	const once = (end?: () => void) => () => {
		if (!open) return;
		open = false;
		end?.();
	};
	return { undo: once(undo), close: once(done) };
}
