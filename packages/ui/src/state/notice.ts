import type { IconName } from '../icon/meanings.js';

/** What it means for the reader, not how important the app finds it. */
export type NoticeTone = 'info' | 'success' | 'warning' | 'destructive';

export const noticeLook: Record<NoticeTone, { ground: string; mark: string }> = {
	info: { ground: 'bg-info-tint', mark: 'text-info' },
	success: { ground: 'bg-success-tint', mark: 'text-success' },
	warning: { ground: 'bg-warning-tint', mark: 'text-warning' },
	destructive: { ground: 'bg-destructive-tint', mark: 'text-destructive' }
};

/** Drawn solid: a status is told apart by its shape as well as its colour. */
export const noticeIcon: Record<NoticeTone, IconName> = {
	info: 'info',
	success: 'success',
	warning: 'warning',
	destructive: 'failed'
};
