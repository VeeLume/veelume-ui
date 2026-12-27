/** The words and timing of the states around data. Pure, tested. */
import type { KitError } from '../collection/types.js';
import type { LabelBag } from '../context/labels.js';
import type { IconName } from '../icon/meanings.js';
import type { Row } from '../surface/types.js';

/** Whatever was thrown, as the error the kit can put into words. */
export const asKitError = (e: unknown): KitError =>
	(e as KitError)?.kind
		? (e as KitError)
		: { kind: 'unknown', cause: e, message: e instanceof Error ? e.message : String(e) };

export type Cause = {
	/** Why, in a sentence. Missing when nobody knows. */
	text?: string;
	icon: IconName;
	/** What the machine said, for whoever has to look into it. */
	details?: string;
};

/**
 * What to say about a failure. The kit words the kinds it knows. A message from
 * a server or a library was not written for the reader, so it goes under the
 * details, unless the failure is one the server explains on purpose.
 */
export function causeOf(error: KitError | undefined, labels: LabelBag): Cause {
	if (!error) return { icon: 'failed' };
	const details = error.message || undefined;
	switch (error.kind) {
		case 'offline':
			return { text: labels.noConnection(), icon: 'offline', details };
		case 'auth-expired':
			return { text: labels.signedOut(), icon: 'locked', details };
		case 'blocked-by-policy':
			return { text: error.reason ?? labels.notAllowed(), icon: 'locked', details };
		case 'validation':
			return { text: details, icon: 'failed' };
		default:
			return { icon: 'failed', details };
	}
}

/** Why one part of a page has no content, and how to try once more. */
export type Failure = { cause: string; onretry?: () => void };

export type DelayOptions = {
	/** Shorter waits than this show nothing, in ms. */
	after?: number;
	/** Once shown it stays this long, or it would flash. */
	atLeast?: number;
	now?: () => number;
};

/**
 * Turns "is waiting" into "show that it is waiting": late to come, and not gone
 * again at once. Returns what to call with each change, and with nothing to stop.
 */
export function delayed(
	show: (shown: boolean) => void,
	{ after = 300, atLeast = 400, now = Date.now }: DelayOptions = {}
): (waiting?: boolean) => void {
	let timer: ReturnType<typeof setTimeout> | undefined;
	let since: number | null = null;
	return (waiting) => {
		clearTimeout(timer);
		if (waiting === undefined) return;
		if (waiting && since === null) {
			timer = setTimeout(() => {
				since = now();
				show(true);
			}, after);
		} else if (!waiting && since !== null) {
			timer = setTimeout(
				() => {
					since = null;
					show(false);
				},
				Math.max(0, atLeast - (now() - since))
			);
		}
	};
}

const WORDS = [22, 14, 27, 18, 24, 12];

/**
 * Rows to draw while the real ones are on their way, for the part that will
 * draw those: texts of uneven length and nothing in them to read.
 */
export function sampleRows(
	count: number,
	{ subtitle = false, trailing = false, badge = false } = {}
): Row[] {
	return Array.from({ length: count }, (_, i) => {
		const length = WORDS[i % WORDS.length];
		return {
			key: `sample-${i}`,
			title: 'n'.repeat(length),
			subtitle: subtitle ? 'n'.repeat(Math.round(length * 0.7)) : undefined,
			trailing: trailing ? 'nnnnnn' : undefined,
			badge: badge ? 'nnnnn' : undefined
		};
	});
}
