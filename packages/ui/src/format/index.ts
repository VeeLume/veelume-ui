/**
 * Values as text, by kind and locale. A view passes a value and says what it
 * is; it never writes a format string.
 *
 * Two locales, on purpose (see `context/`). Digits, signs and calendar dates
 * follow the FORMATTING locale; words follow the MESSAGE locale, the names of
 * months and weekdays included, because "vor 5 Minuten" inside an English
 * sentence is a bug, whatever the region says.
 *
 * Pure and free of Svelte, so it is tested directly.
 */

export type FormatLocales = {
	/** Language of the words. */
	readonly message: string;
	/** Region of the numbers and dates. */
	readonly formatting: string;
};

export type DateKind =
	/** 16 Dec, with its year only when that is not this one. */
	| 'short'
	/** 16 Dec 2026, for a form or a record's facts. */
	| 'full'
	/** Wed 16 Dec */
	| 'weekday'
	/** December 2026 */
	| 'month';

/** A point in time: a Date, epoch milliseconds, or an ISO string. */
export type DateValue = Date | number | string;

export type Format = {
	number: (value: number, options?: Intl.NumberFormatOptions) => string;
	/** A share of one: 0.84 is 84%. */
	percent: (share: number, digits?: number) => string;
	/** A share of one as a change, always signed: +27%, −15%. */
	change: (share: number, digits?: number) => string;
	/** `digits` 0 for a figure on an overview, where cents say nothing. */
	money: (value: number, currency?: string, digits?: number) => string;
	/** 12.5 kg, kept on one line. */
	amount: (value: number, unit: string, digits?: number) => string;
	date: (value: DateValue, kind?: DateKind | Intl.DateTimeFormatOptions) => string;
	/** 14:20 */
	time: (value: DateValue) => string;
	dateTime: (value: DateValue) => string;
	/** "just now", "5 minutes ago", "yesterday"; a date once it is a week old. */
	age: (value: DateValue) => string;
	/** Milliseconds in their two largest units: 2 hr 15 min. */
	duration: (ms: number) => string;
	/** What a file has, in the unit that keeps it short: 48.2 kB, 1.4 MB. */
	bytes: (bytes: number) => string;
	/** Items as a sentence; past three, the first two and how many more. `all` names
	 *  every one, for where the reader needs them. */
	list: (items: readonly string[], all?: boolean) => string;
};

/** The few words `Intl` has no form for. */
export type FormatWords = {
	justNow: () => string;
	andMore: (a: { items: string; count: string }) => string;
};

// Intl constructors are expensive and get called per row; option sets are few,
// so an unbounded cache is fine.
function cached<O extends object, F>(make: (locale: string, options?: O) => F) {
	const all = new Map<string, F>();
	return (locale: string, options?: O): F => {
		const key = `${locale}|${options ? JSON.stringify(options) : ''}`;
		let f = all.get(key);
		if (!f) all.set(key, (f = make(locale, options)));
		return f;
	};
}
const numbers = cached((l, o?: Intl.NumberFormatOptions) => new Intl.NumberFormat(l, o));
const dates = cached((l, o?: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(l, o));
const ages = cached((l, o?: Intl.RelativeTimeFormatOptions) => new Intl.RelativeTimeFormat(l, o));
const lists = cached((l, o?: Intl.ListFormatOptions) => new Intl.ListFormat(l, o));

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const toDate = (value: DateValue) => {
	// A bare day is that day here, not midnight in Greenwich, which is the
	// evening before anywhere west of it.
	if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
		return new Date(`${value}T00:00`);
	}
	return value instanceof Date ? value : new Date(value);
};

/** Whole calendar days from `a` to `b`, whatever daylight saving does between. */
const daysBetween = (a: Date, b: Date) =>
	Math.round(
		(Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) -
			Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) /
			DAY
	);

const languageOf = (locale: string) => new Intl.Locale(locale).language;

/** Whether the region writes a date in figures (16.12.2026) or names the month. */
const inFigures = (locale: string) => languageOf(locale) === 'de';

/** The region's way of writing, with names in the language of the text. */
export function namesLocale({ message, formatting }: FormatLocales): string {
	const language = languageOf(message);
	const region = new Intl.Locale(formatting).region;
	return language === languageOf(formatting)
		? formatting
		: region
			? `${language}-${region}`
			: message;
}

/**
 * Ask the runtime what the locale prefers rather than keep a list of regions.
 * `resolvedOptions().hourCycle` is the well-supported route.
 */
export function hourCycleOf(locale: string): 12 | 24 {
	const cycle = dates(locale, { hour: 'numeric' }).resolvedOptions().hourCycle;
	return cycle === 'h11' || cycle === 'h12' ? 12 : 24;
}

const SIZES = ['kilobyte', 'megabyte', 'gigabyte', 'terabyte'] as const;

export function createFormat(
	locales: FormatLocales,
	words: () => FormatWords,
	now: () => number = Date.now
): Format {
	// A true minus. Intl writes a hyphen, which is shorter than a plus and
	// breaks a column of changes.
	const num = (value: number, options?: Intl.NumberFormatOptions) =>
		numbers(locales.formatting, options)
			.formatToParts(value)
			.map((p) => (p.type === 'minusSign' ? '\u2212' : p.value))
			.join('');

	const digitsOf = (digits: number) => ({
		minimumFractionDigits: digits,
		maximumFractionDigits: digits
	});

	const date: Format['date'] = (value, kind = 'short') => {
		const d = toDate(value);
		const names = namesLocale(locales);
		if (typeof kind !== 'string') {
			const named = /[a-z]/.test(
				`${kind.month ?? ''}${kind.weekday ?? ''}`.replace(/numeric|2-digit/g, '')
			);
			return dates(named ? names : locales.formatting, kind).format(d);
		}
		if (kind === 'month') return dates(names, { month: 'long', year: 'numeric' }).format(d);
		const year: Intl.DateTimeFormatOptions =
			kind === 'full' || d.getFullYear() !== new Date(now()).getFullYear()
				? { year: 'numeric' }
				: {};
		const day = inFigures(locales.formatting)
			? dates(locales.formatting, { day: '2-digit', month: '2-digit', ...year }).format(d)
			: dates(names, { day: 'numeric', month: 'short', ...year }).format(d);
		return kind === 'weekday' ? `${dates(names, { weekday: 'short' }).format(d)} ${day}` : day;
	};

	const time: Format['time'] = (value) =>
		dates(locales.formatting, {
			hour: hourCycleOf(locales.formatting) === 24 ? '2-digit' : 'numeric',
			minute: '2-digit'
		}).format(toDate(value));

	const age: Format['age'] = (value) => {
		const then = toDate(value);
		const ms = then.getTime() - now();
		const abs = Math.abs(ms);
		if (abs < 45_000) return words().justNow();
		const say = (n: number, unit: Intl.RelativeTimeFormatUnit) =>
			ages(locales.message, { numeric: 'auto' }).format(n, unit);
		// Rounded before the unit is picked, so 59.6 minutes is an hour.
		const minutes = Math.round(ms / MINUTE);
		if (Math.abs(minutes) < 60) return say(minutes || Math.sign(ms), 'minute');
		const days = daysBetween(new Date(now()), then);
		if (days === 0) return say(Math.round(ms / HOUR), 'hour');
		if (Math.abs(days) < 7) return say(days, 'day');
		return date(then);
	};

	const duration: Format['duration'] = (ms) => {
		const seconds = Math.round(Math.abs(ms) / 1000);
		const parts: [number, string][] = [
			[Math.floor(seconds / 86_400), 'day'],
			[Math.floor(seconds / 3600) % 24, 'hour'],
			[Math.floor(seconds / 60) % 60, 'minute'],
			[seconds % 60, 'second']
		];
		const first = parts.findIndex(([n]) => n > 0);
		// The next unit down, and only that one: 2 days 3 hr, never 2 days 5 sec.
		return (first < 0 ? parts.slice(3) : parts.slice(first, first + 2))
			.filter(([n], i) => i === 0 || n > 0)
			.map(([n, unit]) =>
				numbers(locales.message, { style: 'unit', unit, unitDisplay: 'short' }).format(n)
			)
			.join(' ');
	};

	return {
		number: num,
		percent: (share, digits = 0) => num(share, { style: 'percent', ...digitsOf(digits) }),
		change: (share, digits = 0) =>
			num(share, { style: 'percent', signDisplay: 'exceptZero', ...digitsOf(digits) }),
		money: (value, currency = 'EUR', digits) =>
			num(value, {
				style: 'currency',
				currency,
				...(digits === undefined ? {} : digitsOf(digits))
			}),
		amount: (value, unit, digits) =>
			`${num(value, digits === undefined ? undefined : digitsOf(digits))}\u00a0${unit}`,
		date,
		time,
		dateTime: (value) => `${date(value, 'full')}, ${time(value)}`,
		age,
		duration,
		bytes: (bytes) => {
			let n = bytes / 1000;
			let unit = 0;
			// By what it is rounded to, so 999.99 kB is 1 MB.
			while (Math.round(n * 10) >= 10_000 && unit < SIZES.length - 1) {
				n /= 1000;
				unit += 1;
			}
			return num(bytes ? Math.max(0.1, n) : 0, {
				style: 'unit',
				unit: SIZES[unit],
				maximumFractionDigits: 1
			});
		},
		list: (items, all = false) =>
			items.length > 3 && !all
				? words().andMore({ items: items.slice(0, 2).join(', '), count: num(items.length - 2) })
				: lists(locales.message, { type: 'conjunction' }).format(items)
	};
}
