/**
 * Colour: an app gives a neutral and an accent, the kit derives every role for
 * light and dark and solves the contrast.
 *
 * Every text, outline and focus role has a design lightness and a WCAG 2.2
 * target. If the design colour misses its target on any surface the role can
 * sit on, its OKLCH lightness moves away from those surfaces (bisection, chroma
 * and hue fixed, checked on the final 8-bit colour) until it meets it on all of
 * them.
 *
 * A port of the generator in the native kit (`veelume-kit`), so one seed gives
 * both kits the same colours. Two differences, both decided for the web:
 * fields in light are white with a 3:1 outline instead of a grey fill, and a
 * seed may carry a second accent for dark.
 *
 * ⚑ This file imports nothing and uses only syntax Node can strip:
 * `bin/theme.mjs` loads it straight from the package, without a build.
 */

/** 8-bit sRGB: what the screen shows, and what contrast is measured on. */
type Rgb = readonly [number, number, number];
type Lab = readonly [number, number, number];

export type Scheme = 'light' | 'dark';

/** What an app gives; everything else is derived. */
export type Seed = {
	/** The surfaces' and text's tint: OKLCH hue in degrees, and how much of it
	 *  they carry. 0 is pure grey, 0.012 is clearly tinted. */
	neutral: { hue: number; chroma: number };
	/** Kept exactly as given while a label reads on it, else solved. `#rrggbb`. */
	accent: string;
	/** The accent in dark, for a brand colour that is too deep there. */
	accentDark?: string;
	/** Colours the app names itself (a release channel, a post type), by OKLCH
	 *  hue. The kit makes them readable in both schemes. */
	extra?: Record<string, number>;
};

/** What a user may choose on top of the scheme (`Settings.Accessibility`). */
export type Seen = {
	/** Every text at least 7:1, and outlines that stand out. */
	contrast?: 'normal' | 'more';
	/** Blue for good and orange-red for bad stay apart for every kind of colour
	 *  blindness. */
	status?: 'green-red' | 'blue-orange';
};

/** A colour with a meaning of its own: a status, or one of the app's extras. */
export type Hue = {
	/** A fill or a mark: a chart series, a dot, a banner's stripe. */
	solid: string;
	/** The label on `solid`. */
	onSolid: string;
	/** A quiet ground: a badge, a message. */
	tint: string;
	/** Text in this colour, on `tint` and on every surface. */
	text: string;
};

/** Every colour of one scheme. Solid ones are `#rrggbb`, washes `rgb(r g b / a)`. */
export type Roles = {
	/** Surfaces by elevation. Dark: lighter is higher. Light: the ground is an
	 *  off-white, `raised` and `overlay` are white. */
	sunk: string;
	ground: string;
	layer: string;
	raised: string;
	overlay: string;
	/** A hovered row or control. */
	hover: string;
	/** Dividers and containers' outlines. No contrast target. */
	divider: string;
	/** A grey button, a segmented track: the text colour washed over whatever is
	 *  under it, so it reads on the ground, a card and a dialog alike. */
	control: string;
	controlHover: string;
	/** A field's fill and its outline. */
	field: string;
	fieldBorder: string;
	/** Body text, 7:1 on every surface. */
	text: string;
	/** Secondary text, 4.5:1. */
	muted: string;
	/** Placeholders and disabled text, 3:1. */
	faint: string;
	/** An outline that alone shows a control or its state, 3:1. */
	border: string;
	/** The focus ring, 3:1 on every surface. */
	focus: string;
	accent: string;
	onAccent: string;
	/** What is selected or switched on. */
	accentTint: string;
	/** Text in the accent colour, 4.5:1 where text sits. */
	link: string;
	good: Hue;
	warn: Hue;
	bad: Hue;
	info: Hue;
	extra: Record<string, Hue>;
};

/** The kit's own status hues, the same in every app: good leans teal and bad
 *  vermilion, so the two part for colour-blind people too. */
export const statusHues = { good: 165, warn: 75, bad: 28, info: 245 } as const;

/** The other set. Blue is taken by good, so info is violet. */
export const blueOrangeHues = { good: 245, warn: 75, bad: 40, info: 300 } as const;

const WHITE: Rgb = [255, 255, 255];

// ── OKLab (Björn Ottosson's matrices) ──────────────────────────────────────

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLinear = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

function labOfLinear([r, g, b]: Lab): Lab {
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	return [
		0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
		1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
		0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
	];
}

function linearOfLab([L, a, b]: Lab): Lab {
	const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
	return [
		4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
		-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
		-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
	];
}

const linearOf = (c: Rgb): Lab => [
	toLinear(c[0] / 255),
	toLinear(c[1] / 255),
	toLinear(c[2] / 255)
];
const labOf = (c: Rgb): Lab => labOfLinear(linearOf(c));
const distance = (a: Lab, b: Lab) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

function oklchOf(c: Rgb): { l: number; c: number; h: number } {
	const [l, a, b] = labOf(c);
	return { l, c: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 };
}

/**
 * OKLCH into sRGB by CSS Color 4's gamut mapping: chroma drops at constant
 * lightness and hue until the colour fits, or until clipping it moves it less
 * than a just-noticeable 0.02.
 */
function srgb(l: number, c: number, h: number): Rgb {
	if (l >= 1) return WHITE;
	if (l <= 0) return [0, 0, 0];
	const rad = (h * Math.PI) / 180;
	const at = (k: number) => linearOfLab([l, k * Math.cos(rad), k * Math.sin(rad)]);
	const fits = (x: Lab) => x.every((v) => v >= -1e-6 && v <= 1 + 1e-6);

	let found = at(c);
	if (!fits(found)) {
		let lo = 0;
		let hi = c;
		let clipped: Lab | null = null;
		while (hi - lo > 1e-4) {
			const mid = (lo + hi) / 2;
			const candidate = at(mid);
			if (fits(candidate)) {
				lo = mid;
				continue;
			}
			const cut: Lab = [clamp(candidate[0]), clamp(candidate[1]), clamp(candidate[2])];
			if (distance(labOfLinear(candidate), labOfLinear(cut)) < 0.02) {
				clipped = cut;
				break;
			}
			hi = mid;
		}
		found = clipped ?? at(lo);
	}
	const byte = (v: number) => Math.round(clamp(fromLinear(clamp(v))) * 255);
	return [byte(found[0]), byte(found[1]), byte(found[2])];
}

/** Yellows darkened in place turn olive: between hues 55 and 115 they turn
 *  toward orange as they darken. Never past brown, or an orange ends up red. */
const torsion = (l: number, h: number) =>
	h >= 55 && h <= 115 && l < 0.78 ? Math.max(55, h - Math.min(25, (0.78 - l) * 95)) : h;

const tone = (l: number, c: number, h: number) => srgb(l, c, torsion(l, h));

// ── Contrast (WCAG 2.2) ────────────────────────────────────────────────────

function luminance(c: Rgb): number {
	const [r, g, b] = linearOf(c);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: Rgb, b: Rgb): number {
	const [x, y] = [luminance(a), luminance(b)];
	return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** The contrast between two `#rrggbb` colours, 1 to 21. */
export const contrast = (a: string, b: string): number => ratio(parseHex(a), parseHex(b));

export function parseHex(hex: string): Rgb {
	const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
	if (!m) throw new Error(`Not a #rrggbb colour: ${hex}`);
	const n = parseInt(m[1], 16);
	return [n >> 16, (n >> 8) & 255, n & 255];
}

// ── Colour blindness ───────────────────────────────────────────────────────

/** What the two kinds of red-green blindness make of a colour (Machado and others,
 *  2009, at full strength), in linear light. */
const BLIND: readonly (readonly [Lab, Lab, Lab])[] = [
	[
		[0.152286, 1.052583, -0.204868],
		[0.114503, 0.786281, 0.099216],
		[-0.003882, -0.048116, 1.051998]
	],
	[
		[0.367322, 0.860646, -0.227968],
		[0.280085, 0.672501, 0.047413],
		[-0.01182, 0.04294, 0.968881]
	]
];

/** How far two `#rrggbb` colours are apart for a red-green blind person. From 8 on
 *  they are told apart at a glance, under 6 they are one colour. */
export function apartWhenBlind(a: string, b: string): number {
	const seen = (hex: string, m: (typeof BLIND)[number]) => {
		const c = linearOf(parseHex(hex));
		const row = (r: Lab) => clamp(r[0] * c[0] + r[1] * c[1] + r[2] * c[2]);
		return labOfLinear([row(m[0]), row(m[1]), row(m[2])]);
	};
	return 100 * Math.min(...BLIND.map((m) => distance(seen(a, m), seen(b, m))));
}

/** The app's own colours that a red-green blind person takes for one another. */
export function lookAlike(seed: Seed): { a: string; b: string; scheme: Scheme }[] {
	return (['light', 'dark'] as const).flatMap((scheme) => {
		const own = Object.entries(roles(seed, scheme).extra);
		return own.flatMap(([a, x], i) =>
			own
				.slice(i + 1)
				.filter(([, y]) => apartWhenBlind(x.solid, y.solid) < 6)
				.map(([b]) => ({ a, b, scheme }))
		);
	});
}

const toHex = (c: Rgb) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');

/**
 * The tone at `design` lightness if it meets `target` on every colour in
 * `against` (and `also`), else the nearest one that does: lighter in dark,
 * darker in light.
 */
function solve(
	dark: boolean,
	design: number,
	[c, h]: readonly [number, number],
	against: readonly Rgb[],
	target: number,
	also: (c: Rgb) => boolean = () => true
): Rgb {
	const ok = (l: number) => {
		const color = tone(l, c, h);
		return against.every((s) => ratio(color, s) >= target) && also(color);
	};
	if (ok(design)) return tone(design, c, h);
	let [lo, hi] = dark ? [design, 1] : [0, design];
	for (let i = 0; i < 40; i++) {
		const mid = (lo + hi) / 2;
		if (dark === ok(mid)) hi = mid;
		else lo = mid;
	}
	return tone(dark ? hi : lo, c, h);
}

/** A colour laid over whatever is under it. */
type Wash = { color: Rgb; alpha: number };

const over = (w: Wash, s: Rgb): Rgb => [
	Math.round(w.color[0] * w.alpha + s[0] * (1 - w.alpha)),
	Math.round(w.color[1] * w.alpha + s[1] * (1 - w.alpha)),
	Math.round(w.color[2] * w.alpha + s[2] * (1 - w.alpha))
];

/** The least alpha from `alpha` up that `ok` takes. */
function wash(color: Rgb, alpha: number, ok: (w: Wash) => boolean): Wash {
	while (alpha < 0.5 && !ok({ color, alpha })) alpha += 0.005;
	return { color, alpha };
}

const washCss = (w: Wash) => `rgb(${w.color.join(' ')} / ${w.alpha.toFixed(3)})`;

// ── Seed to roles ──────────────────────────────────────────────────────────

/** Every colour of one scheme, derived from the seed. */
export function roles(seed: Seed, scheme: Scheme, seen: Seen = {}): Roles {
	const dark = scheme === 'dark';
	const more = seen.contrast === 'more';
	const blue = seen.status === 'blue-orange';
	const { hue: nh, chroma: nc } = seed.neutral;
	const accentSeed = parseHex((dark && seed.accentDark) || seed.accent);
	const accent = oklchOf(accentSeed);
	const neutral = (l: number, k: number) => tone(l, nc * k, nh);
	// A light tint of a red-orange neutral reads pink; warm neutrals lean toward
	// yellow in light, where an off-white reads as paper.
	const paperHue = nh >= 20 && nh <= 90 ? nh + (70 - nh) * 0.75 : nh;
	const paper = (l: number, k: number) => tone(l, nc * k, paperHue);

	const groundL = dark ? 0.185 : 0.955;
	// Dark: small steps, and a surface takes on more of the app's tint as it rises.
	// Larger steps in plain grey read as brighter and flatter, not as higher.
	const [sunk, ground, layer, raised, overlay, hover, quietDivider] = dark
		? [
				neutral(0.165, 1),
				neutral(groundL, 1),
				neutral(0.205, 1.2),
				neutral(0.225, 1.5),
				neutral(0.25, 1.6),
				neutral(0.285, 1.6),
				neutral(0.295, 1.6)
			]
		: [
				paper(0.925, 0.8),
				paper(groundL, 0.65),
				paper(0.978, 0.4),
				WHITE,
				WHITE,
				paper(0.93, 0.7),
				paper(0.87, 0.7)
			];
	const surfaces = [sunk, ground, layer, raised, overlay];
	// Above the hover in dark, so what is selected stands out on a card too.
	const accentTint = dark
		? tone(0.3, Math.min(accent.c * 0.35, 0.06), accent.h)
		: tone(groundL - 0.03, Math.min(accent.c * 0.35, 0.06), accent.h);

	const step = (w: Wash, under: (s: Rgb) => Rgb) =>
		Math.min(...surfaces.map((s) => ratio(over(w, s), under(s))));
	const textL = dark ? (more ? 0.99 : 0.95) : more ? 0.12 : 0.2;
	const ink = tone(textL, nc * 0.6, nh);
	const control = wash(ink, dark ? 0.07 : 0.06, (w) => step(w, (s) => s) >= 1.12);
	const controlHover = wash(
		ink,
		control.alpha + 0.04,
		(w) => step(w, (s) => over(control, s)) >= 1.08
	);

	const rows = [...surfaces, hover, accentTint];
	const filled = [...rows, ...surfaces.map((s) => over(control, s))];
	const labels = [...filled, ...surfaces.map((s) => over(controlHover, s))];

	const text = solve(dark, textL, [nc * 0.6, nh], labels, 7);
	// Well under body text in dark, or everything on a page asks for attention.
	const muted = solve(dark, dark ? 0.75 : 0.475, [nc * 1.2, nh], filled, more ? 9 : 4.5);
	const faint = solve(
		dark,
		dark ? 0.58 : 0.64,
		[nc * 1.2, nh],
		// Light fields are white, so only dark ones are a wash over what is under them.
		[...surfaces, ...(dark ? surfaces.map((s) => over(control, s)) : [])],
		more ? 7 : 4.5
	);
	const border = solve(
		dark,
		dark ? 0.59 : 0.68,
		[nc * 1.2, nh],
		more ? surfaces : [ground, layer, raised],
		more ? 4.5 : 3
	);
	const divider = more
		? solve(dark, dark ? 0.32 : 0.87, [nc * 1.2, nh], surfaces, 3)
		: quietDivider;

	// The seed stays the fill while a label reads on it and it stands apart from
	// the ground: a button is known by its label, so it needs no 3:1 edge.
	const darkLabel = tone(0.2, Math.min(accent.c * 0.3, 0.04), accent.h);
	const label = more ? 7 : 4.5;
	const reads = (fill: Rgb) => Math.max(ratio(WHITE, fill), ratio(darkLabel, fill)) >= label;
	const apart = distance(labOf(accentSeed), [groundL, 0, 0]) >= 0.12;
	const accentFill =
		reads(accentSeed) && apart
			? accentSeed
			: solve(dark, accent.l, [accent.c, accent.h], [ground, layer], 3, reads);
	const onWhite = ratio(WHITE, accentFill);
	const onAccent =
		onWhite >= label && onWhite >= ratio(darkLabel, accentFill) * 0.8 ? WHITE : darkLabel;
	const link = solve(
		dark,
		dark ? Math.max(accent.l, 0.81) : Math.min(accent.l, 0.55),
		[accent.c, accent.h],
		rows,
		more ? 7 : 4.5
	);
	const focus = solve(
		dark,
		dark ? Math.max(accent.l, 0.72) : accent.l,
		[accent.c, accent.h],
		[...surfaces, hover],
		more ? 4.5 : 3
	);

	const hueRoles = (
		h: number,
		warn = false,
		design = dark ? 0.72 : 0.6,
		/** What a label on the solid colour has at least. */
		target = 4.5
	): Hue => {
		const c = dark ? 0.105 : 0.15;
		const label = tone(0.22, 0.03, h);
		const labelReads = (fill: Rgb) => Math.max(ratio(WHITE, fill), ratio(label, fill)) >= target;
		// Warn stays a bright amber with a dark label in both schemes: an amber
		// darkened for contrast reads brown.
		const solid = warn
			? tone(0.8, dark ? 0.15 : 0.16, h)
			: solve(dark, design, [c, h], [ground, layer, raised], more ? 4.5 : 3, labelReads);
		const tint = tone(dark ? 0.31 : groundL - 0.03, dark ? 0.055 : 0.035, h);
		return {
			solid: toHex(solid),
			onSolid: toHex(warn || ratio(label, solid) >= ratio(WHITE, solid) ? label : WHITE),
			tint: toHex(tint),
			text: toHex(solve(dark, dark ? 0.8 : 0.48, [c, h], [...surfaces, tint], more ? 7 : 4.5))
		};
	};

	const status = blue ? blueOrangeHues : statusHues;

	return {
		sunk: toHex(sunk),
		ground: toHex(ground),
		layer: toHex(layer),
		raised: toHex(raised),
		overlay: toHex(overlay),
		hover: toHex(hover),
		divider: toHex(divider),
		control: washCss(control),
		controlHover: washCss(controlHover),
		field: dark ? washCss(control) : toHex(WHITE),
		fieldBorder: toHex(dark && !more ? divider : border),
		text: toHex(text),
		muted: toHex(muted),
		faint: toHex(faint),
		border: toHex(border),
		focus: toHex(focus),
		accent: toHex(accentFill),
		onAccent: toHex(onAccent),
		accentTint: toHex(accentTint),
		link: toHex(link),
		good: hueRoles(status.good, false, more && dark ? 0.86 : undefined),
		warn: hueRoles(status.warn, true),
		// Darker than good: to a red-green blind eye the two differ by lightness alone.
		// It is the ground of every count, so its label counts as text.
		bad: hueRoles(status.bad, false, dark ? 0.635 : more ? 0.42 : 0.53, label),
		info: hueRoles(status.info, false, blue ? (dark ? 0.6 : more ? 0.38 : 0.45) : undefined),
		extra: Object.fromEntries(
			Object.entries(seed.extra ?? {}).map(([name, hue]) => [name, hueRoles(hue)])
		)
	};
}

// ── Roles to CSS ───────────────────────────────────────────────────────────

/**
 * The scheme as CSS custom properties. The names shadcn uses keep their names,
 * so utilities like `bg-card` and themes' own overrides go on working; the
 * roles that convention lacks get names of their own.
 */
export function themeTokens(r: Roles): Record<string, string> {
	const hue = (name: string, h: Hue) => ({
		[`--${name}`]: h.solid,
		[`--${name}-foreground`]: h.onSolid,
		[`--${name}-tint`]: h.tint,
		[`--${name}-text`]: h.text
	});
	return {
		'--sunk': r.sunk,
		'--background': r.ground,
		'--foreground': r.text,
		'--layer': r.layer,
		'--card': r.raised,
		'--card-foreground': r.text,
		'--popover': r.overlay,
		'--popover-foreground': r.text,
		'--primary': r.accent,
		'--primary-foreground': r.onAccent,
		'--primary-text': r.link,
		'--secondary': r.control,
		'--secondary-hover': r.controlHover,
		'--secondary-foreground': r.text,
		'--muted': r.hover,
		'--muted-foreground': r.muted,
		'--faint': r.faint,
		'--accent': r.accentTint,
		'--accent-foreground': r.text,
		'--border': r.divider,
		'--outline': r.border,
		'--field': r.field,
		'--input': r.fieldBorder,
		'--ring': r.focus,
		...hue('success', r.good),
		...hue('warning', r.warn),
		...hue('destructive', r.bad),
		...hue('info', r.info),
		...Object.assign({}, ...Object.entries(r.extra).map(([name, h]) => hue(`hue-${name}`, h)))
	};
}

/** Which schemes an app ships. */
export type Ships = 'both' | Scheme;

/**
 * The app's whole `theme.css`. `.light` and `.dark` also work on any element,
 * so one page can show both; an app that ships one scheme has it on `:root`.
 */
export function themeCss(seed: Seed, ships: Ships = 'both'): string {
	const tokens = (scheme: Scheme, seen?: Seen) => themeTokens(roles(seed, scheme, seen));
	const linesOf = (all: Record<string, string>) =>
		Object.entries(all).map(([name, value]) => `\t${name}: ${value};`);
	const block = (selector: string, scheme: Scheme) =>
		`${selector} {\n\tcolor-scheme: ${scheme};\n\t--radius: 8px;\n${linesOf(tokens(scheme)).join('\n')}\n}\n`;

	/** What a choice of the user changes, and nothing else. Later ones win, so both
	 *  together come last. */
	const chosen = (scheme: Scheme) => {
		const usual = tokens(scheme);
		return CHOICES.map(([attributes, seen]) => {
			const root = `:root${attributes}`;
			// `:not(.dark)`, or what dark leaves as it is would come from light.
			const selector =
				ships !== 'both'
					? root
					: scheme === 'dark'
						? `.dark${attributes},\n${root} .dark`
						: `${root}:not(.dark),\n.light${attributes},\n${root} .light`;
			const changed = Object.entries(tokens(scheme, seen)).filter(
				([name, value]) => usual[name] !== value
			);
			return `${selector} {\n${linesOf(Object.fromEntries(changed)).join('\n')}\n}\n`;
		});
	};
	if (ships !== 'both') return [block(':root', ships), ...chosen(ships)].join('\n');
	return [
		block(':root,\n.light', 'light'),
		block('.dark', 'dark'),
		...chosen('light'),
		...chosen('dark')
	].join('\n');
}

const MORE = "[data-contrast='more']";
const BLUE = "[data-status='blue-orange']";
const CHOICES: readonly (readonly [string, Seen])[] = [
	[MORE, { contrast: 'more' }],
	[BLUE, { status: 'blue-orange' }],
	[MORE + BLUE, { contrast: 'more', status: 'blue-orange' }]
];
