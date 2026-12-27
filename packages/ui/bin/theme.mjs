#!/usr/bin/env node
/**
 * Writes an app's colours from its seed:
 *
 *   pnpm veelume-theme --accent "#2563eb" --neutral 255,0.008 > src/theme.css
 *
 * The output starts with the command that made it, so changing a colour is
 * running that command again, never editing the numbers.
 *
 * ⚑ The generator is TypeScript inside a package, and Node refuses to strip
 * types under node_modules. So its text is stripped here and imported from
 * memory, which works because it imports nothing itself.
 */
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { parseArgs } from 'node:util';

const usage = `veelume-theme --accent "#rrggbb" [options] > src/theme.css

  --neutral hue,amount    the greys' tint: OKLCH hue and chroma (default 0,0)
  --accent-dark "#rrggbb" a second accent for dark
  --scheme both|light|dark  the schemes the app ships (default both)
  --extra name=hue        a colour of the app's own, by OKLCH hue; repeatable`;

const fail = (message) => {
	console.error(`${message}\n\n${usage}`);
	process.exit(1);
};

let values;
try {
	({ values } = parseArgs({
		options: {
			accent: { type: 'string' },
			'accent-dark': { type: 'string' },
			neutral: { type: 'string', default: '0,0' },
			scheme: { type: 'string', default: 'both' },
			extra: { type: 'string', multiple: true, default: [] },
			help: { type: 'boolean', default: false }
		}
	}));
} catch (e) {
	fail(e.message);
}
if (values.help) {
	console.log(usage);
	process.exit(0);
}
if (!values.accent) fail('An accent is needed.');
if (!['both', 'light', 'dark'].includes(values.scheme)) fail(`Unknown scheme: ${values.scheme}`);

const [hue, chroma] = values.neutral.split(',').map(Number);
if (!Number.isFinite(hue) || !Number.isFinite(chroma)) fail(`Not a neutral: ${values.neutral}`);

const extra = {};
for (const entry of values.extra) {
	const [, name, degrees] = /^([a-z][a-z0-9-]*)=([\d.]+)$/.exec(entry) ?? [];
	if (!name) fail(`Not a name=hue: ${entry}`);
	extra[name] = Number(degrees);
}

const source = readFileSync(new URL('../src/theme/palette.ts', import.meta.url), 'utf8');
const { lookAlike, themeCss } = await import(
	`data:text/javascript,${encodeURIComponent(stripTypeScriptTypes(source))}`
);

const args = [`--accent "${values.accent}"`];
if (values['accent-dark']) args.push(`--accent-dark "${values['accent-dark']}"`);
if (hue || chroma) args.push(`--neutral ${values.neutral}`);
if (values.scheme !== 'both') args.push(`--scheme ${values.scheme}`);
for (const entry of values.extra) args.push(`--extra ${entry}`);

try {
	const seed = {
		neutral: { hue, chroma },
		accent: values.accent,
		accentDark: values['accent-dark'],
		extra
	};
	const css = themeCss(seed, values.scheme);
	// On stderr, so the file stays clean.
	for (const { a, b, scheme } of lookAlike(seed)) {
		if (values.scheme !== 'both' && values.scheme !== scheme) continue;
		console.error(
			`${a} and ${b} look the same to red-green blind people in ${scheme}. Move one hue, or never tell them apart by colour alone.`
		);
	}
	process.stdout.write(
		`/*\n * Generated. Change a colour by running this again:\n *\n *   pnpm veelume-theme ${args.join(' ')} > src/theme.css\n */\n@import '@veelume/ui/styles.css';\n\n${css}`
	);
} catch (e) {
	fail(e.message);
}
