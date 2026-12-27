import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
	apartWhenBlind,
	contrast,
	lookAlike,
	parseHex,
	roles,
	themeCss,
	themeTokens,
	type Seed
} from '../src/theme/palette.ts';

const seeds: Record<string, Seed> = {
	green: {
		neutral: { hue: 160, chroma: 0.006 },
		accent: '#0b6b4f',
		accentDark: '#52b69a'
	},
	violet: {
		neutral: { hue: 285, chroma: 0.012 },
		accent: '#a996ff',
		extra: { live: 150, test: 60 }
	},
	amber: { neutral: { hue: 60, chroma: 0.01 }, accent: '#e9a23b' },
	black: { neutral: { hue: 0, chroma: 0 }, accent: '#171717' },
	white: { neutral: { hue: 0, chroma: 0 }, accent: '#fafafa' }
};
const schemes = ['light', 'dark'] as const;

/** `rgb(r g b / a)` over a solid colour, as the browser blends it. */
function washed(wash: string, under: string): string {
	const m = /^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/.exec(wash);
	if (!m) return wash;
	const a = Number(m[4]);
	return (
		'#' +
		parseHex(under)
			.map((v, i) => Math.round(Number(m[i + 1]) * a + v * (1 - a)))
			.map((v) => v.toString(16).padStart(2, '0'))
			.join('')
	);
}

for (const [name, seed] of Object.entries(seeds)) {
	for (const scheme of schemes) {
		test(`${name}, ${scheme}: text and outlines read wherever they sit`, () => {
			const r = roles(seed, scheme);
			const surfaces = [r.sunk, r.ground, r.layer, r.raised, r.overlay];
			const rows = [...surfaces, r.hover, r.accentTint];
			const atLeast = (fg: string, bg: string, want: number, what: string) =>
				assert.ok(contrast(fg, bg) >= want, `${what}: ${contrast(fg, bg).toFixed(2)} on ${bg}`);

			for (const s of rows) {
				atLeast(r.text, s, 7, 'text');
				atLeast(r.muted, s, 4.5, 'muted');
				atLeast(r.link, s, 4.5, 'link');
			}
			for (const s of surfaces) {
				atLeast(r.text, washed(r.controlHover, s), 7, 'label on a hovered grey button');
				atLeast(r.muted, washed(r.field, s), 4.5, 'hint in a field');
				atLeast(r.faint, s, 4.5, 'faint text');
				atLeast(r.faint, washed(r.field, s), 4.5, 'placeholder in a field');
				atLeast(r.focus, s, 3, 'focus ring');
			}
			for (const s of [r.ground, r.layer, r.raised]) atLeast(r.border, s, 3, 'outline');
			atLeast(r.onAccent, r.accent, 4.5, 'label on the accent');
			for (const hue of [r.good, r.warn, r.bad, r.info, ...Object.values(r.extra)]) {
				atLeast(hue.onSolid, hue.solid, 4.5, 'label on a status fill');
				for (const s of [...surfaces, hue.tint]) atLeast(hue.text, s, 4.5, 'status text');
			}
		});
	}
}

for (const scheme of schemes) {
	test(`${scheme}: good and bad stay apart for a red-green blind person`, () => {
		const r = roles(seeds.green, scheme);
		const apart = apartWhenBlind(r.good.solid, r.bad.solid);
		assert.ok(apart >= 8, `${r.good.solid} and ${r.bad.solid}: ${apart.toFixed(1)}`);
	});
}

test('colours of an app that look the same to a colour-blind person are named', () => {
	const seed = { ...seeds.green, extra: { moss: 150, rust: 40 } };
	assert.ok(lookAlike(seed).some((p) => p.a === 'moss' && p.b === 'rust'));
	assert.deepEqual(lookAlike({ ...seed, extra: { sea: 220, rust: 40 } }), []);
});

test('an accent stays exactly as given while a label reads on it', () => {
	assert.equal(roles(seeds.green, 'light').accent, '#0b6b4f');
	assert.equal(roles(seeds.green, 'dark').accent, '#52b69a');
	for (const scheme of schemes) {
		assert.equal(roles(seeds.violet, scheme).accent, '#a996ff');
		assert.equal(roles(seeds.amber, scheme).accent, '#e9a23b');
	}
});

test('an accent that vanishes into the ground is moved', () => {
	assert.notEqual(roles(seeds.black, 'dark').accent, '#171717');
	assert.notEqual(roles(seeds.white, 'light').accent, '#fafafa');
});

test('light fields are white with an outline that alone shows them', () => {
	for (const seed of Object.values(seeds)) {
		const r = roles(seed, 'light');
		assert.equal(r.field, '#ffffff');
		assert.ok(contrast(r.fieldBorder, '#ffffff') >= 3);
	}
});

test('status colours are the same whatever the accent', () => {
	const grey = { hue: 0, chroma: 0 };
	const a = roles({ neutral: grey, accent: '#0b6b4f' }, 'dark');
	const b = roles({ neutral: grey, accent: '#e9a23b' }, 'dark');
	assert.deepEqual([a.good, a.warn, a.bad, a.info], [b.good, b.warn, b.bad, b.info]);
});

test('both schemes set the same names', () => {
	for (const seed of Object.values(seeds)) {
		const [light, dark] = schemes.map((s) => Object.keys(themeTokens(roles(seed, s))));
		assert.deepEqual(light, dark);
	}
});

test('an app that ships one scheme has it on the root alone', () => {
	const css = themeCss(seeds.violet, 'dark');
	assert.match(css, /^:root \{\n\tcolor-scheme: dark;/);
	assert.doesNotMatch(css, /\.dark|\.light/);
	assert.match(css, /--hue-live-tint: #/);
});

test('a colour that is not one is refused', () => {
	assert.throws(() => roles({ neutral: { hue: 0, chroma: 0 }, accent: 'green' }, 'light'));
});

test('the command writes the same colours, with itself on top', () => {
	const bin = fileURLToPath(new URL('../bin/theme.mjs', import.meta.url));
	const out = execFileSync(
		process.execPath,
		['--no-warnings', bin, '--accent', '#a996ff', '--neutral', '285,0.012', '--extra', 'live=150'],
		{ encoding: 'utf8' }
	);
	assert.match(out, /pnpm veelume-theme --accent "#a996ff" --neutral 285,0\.012 --extra live=150/);
	const seed: Seed = { ...seeds.violet, extra: { live: 150 } };
	assert.ok(out.endsWith(themeCss(seed)));
});
