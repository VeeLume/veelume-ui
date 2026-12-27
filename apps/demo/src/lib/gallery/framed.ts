/**
 * Which device this document stands in for, if the gallery opened it in a frame
 * (`?frame=phone`). Read once: a link inside the frame drops the parameter, and
 * the page behind it is still in the frame.
 */
export const framed: string | null =
	typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('frame');
