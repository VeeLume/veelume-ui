/** How many decimals a step has, and so the values it leads to. */
export function decimalsOf(step: number): number {
	if (!Number.isFinite(step) || step <= 0) return 0;
	let digits = 0;
	while (digits < 6 && Math.abs(step * 10 ** digits - Math.round(step * 10 ** digits)) > 1e-9)
		digits++;
	return digits;
}

/** How far along a value is, from 0 to 1. Outside the ends it stays at the end. */
export function shareOf(value: number, min: number, max: number): number {
	if (!(max > min) || !Number.isFinite(value)) return 0;
	return Math.min(1, Math.max(0, (value - min) / (max - min)));
}
