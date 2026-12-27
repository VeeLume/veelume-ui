/** A size of the kit in pixels: `sizeOf(node, '--row')`. They are written in rem, and a
 *  custom property is read back as it was written. 0 where there is none. */
export function sizeOf(node: Element, name: string): number {
	const written = getComputedStyle(node).getPropertyValue(name).trim();
	const n = parseFloat(written) || 0;
	return written.endsWith('rem')
		? n * parseFloat(getComputedStyle(document.documentElement).fontSize)
		: n;
}
