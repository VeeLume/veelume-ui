/**
 * Window-size classes, Material's set.
 *
 * The shell asks this ("showRail?"), never the raw width — so changing where
 * the rail gives way to a bottom bar is one edit here rather than a grep across
 * components.
 *
 * All widths are for text at its normal size. Someone who sets a larger font in the
 * browser fits less into the same window, so for them it counts as a narrower one.
 *
 * Exported because apps legitimately need the same answer: stibu moves Kunden
 * into a "Mehr" page on compact, which is a content decision the shell cannot
 * make for it.
 */

const COMPACT = 600;
/** Tailwind's `md`. `Surface.Split` goes by its own width and only begins with this. */
const SPLIT = 768;
const MEDIUM = 840;
const LARGE = 1200;
const XLARGE = 1600;

const textScale = () =>
	(parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16;

class Breakpoints {
	/** How much larger than normal the user's text is: 2 for twice the size. */
	scale = $state(typeof window === 'undefined' ? 1 : textScale());
	// 1024 rather than 0 for the pre-browser value: SSR and the first paint
	// should assume the common case, not collapse to mobile and then jump.
	#window = $state(typeof window === 'undefined' ? 1024 : window.innerWidth);

	/** The window's width, as text of the normal size would see it. */
	get width() {
		return this.#window / this.scale;
	}

	/** The same for the width of a part. */
	room(width: number): number {
		return width / this.scale;
	}

	constructor() {
		if (typeof window !== 'undefined') window.addEventListener('resize', () => this.measure());
	}

	/** After the text has changed its size, which no event tells. */
	measure() {
		if (typeof window === 'undefined') return;
		this.#window = window.innerWidth;
		this.scale = textScale();
	}

	get isCompact() {
		return this.width < COMPACT;
	}
	get isMedium() {
		return this.width >= COMPACT && this.width < MEDIUM;
	}
	get isExpanded() {
		return this.width >= MEDIUM && this.width < LARGE;
	}
	get isLarge() {
		return this.width >= LARGE && this.width < XLARGE;
	}
	get isExtraLarge() {
		return this.width >= XLARGE;
	}
	get isDesktop() {
		return this.width >= MEDIUM;
	}

	/** A list and its record fit side by side; below, they take turns. */
	get isSplit() {
		return this.width >= SPLIT;
	}

	/** Compact and medium get the bottom bar; anything wider gets the rail. */
	get showBottomNav() {
		return this.isCompact || this.isMedium;
	}
	get showRail() {
		return this.isDesktop;
	}
	/** The rail only earns its labels once there is width to spare. */
	get showLabels() {
		return this.isLarge || this.isExtraLarge;
	}
}

export const breakpoints = new Breakpoints();
