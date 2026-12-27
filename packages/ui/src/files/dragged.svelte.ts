/**
 * Files being dragged over the window, watched once for every place that takes them.
 *
 * A browser opens a file that is dropped beside such a place and leaves the app, with
 * whatever was typed in it. So while there is a place, a drop anywhere else does
 * nothing. A part of the app with a drop of its own is left alone.
 */

let on = $state(false);
let over = $state.raw<Element | null>(null);

/** What was dropped, and which of it are folders. */
export type Dropped = { files: File[]; folders: Set<File> };

const places = new Map<Element, (dropped: Dropped) => void>();
let watching: AbortController | undefined;
let ending: ReturnType<typeof setTimeout> | undefined;

export const dragged = {
	/** Files are over the window. */
	get on() {
		return on;
	},
	/** The place they are over. */
	get over() {
		return over;
	}
};

const placeAt = (e: Event): Element | null => {
	for (let el = e.target as Element | null; el; el = el.parentElement)
		if (places.has(el)) return el;
	return null;
};
const isTaken = (e: DragEvent) =>
	e.defaultPrevented || (e.target as Element).matches?.('input[type=file]');

/** A browser repeats `dragover` three times a second or more for as long as it lasts. */
const SILENT = 1000;
function endIn(ms: number) {
	clearTimeout(ending);
	ending = setTimeout(end, ms);
}
function end() {
	clearTimeout(ending);
	on = false;
	over = null;
}

function onover(e: DragEvent) {
	if (!e.dataTransfer?.types.includes('Files') || isTaken(e)) return;
	// Not every way out of a drag is told: Escape, or another window coming up.
	endIn(SILENT);
	over = placeAt(e);
	on = true;
	e.preventDefault();
	e.dataTransfer.dropEffect = over ? 'copy' : 'none';
}

function ondrop(e: DragEvent) {
	const place = placeAt(e);
	const mine = !!e.dataTransfer?.types.includes('Files') && !isTaken(e);
	end();
	if (!mine) return;
	e.preventDefault();
	if (place) places.get(place)?.(read(e.dataTransfer!));
}

/** At once: the browser empties what was dropped when the event is over. */
function read(data: DataTransfer): Dropped {
	const folders = new Set<File>();
	const files: File[] = [];
	for (const item of data.items) {
		if (item.kind !== 'file') continue;
		const file = item.getAsFile();
		if (!file) continue;
		files.push(file);
		if (item.webkitGetAsEntry()?.isDirectory) folders.add(file);
	}
	return { files, folders };
}

/** Makes an element take files, until the returned function is called. */
export function takeDrops(place: Element, take: (dropped: Dropped) => void): () => void {
	places.set(place, take);
	if (!watching) {
		watching = new AbortController();
		const { signal } = watching;
		addEventListener('dragenter', onover, { signal });
		addEventListener('dragover', onover, { signal });
		addEventListener('drop', ondrop, { signal });
		addEventListener(
			'dragleave',
			(e) => {
				// Out of the window. Safari says so at every element, so wait for the next one.
				if (!e.relatedTarget || e.relatedTarget === e.target) endIn(100);
			},
			{ signal }
		);
	}
	return () => {
		places.delete(place);
		if (places.size) return;
		watching?.abort();
		watching = undefined;
		end();
	};
}
