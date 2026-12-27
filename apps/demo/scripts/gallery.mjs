/**
 * Fails when a public component of the kit has no gallery page.
 *
 * Reads the kit's index files as text: `export { default as X } from './X.svelte'`
 * is a component named X, and in a module whose parts hang off one name
 * (`Surface.List`) an imported `.svelte` file is that name's part.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { groups, owed } from '../src/lib/gallery/pages.ts';

const kit = new URL('../../../packages/ui/src/', import.meta.url);
const routes = new URL('../src/routes/gallery/', import.meta.url);

const found = [];
for (const dir of readdirSync(kit, { withFileTypes: true })) {
	const file = new URL(`${dir.name}/index.ts`, kit);
	if (!dir.isDirectory() || !existsSync(file)) continue;
	const text = readFileSync(file, 'utf8');
	for (const [, name] of text.matchAll(/export \{ default as (\w+) \} from '\.\/\w+\.svelte'/g)) {
		found.push(name);
	}
	const parts = [...text.matchAll(/^import (\w+) from '\.\.?\/[\w/]+\.svelte'/gm)].map((m) => m[1]);
	if (parts.length) {
		const space = /export const ([A-Z]\w+) = \{/.exec(text)?.[1];
		if (!space) throw new Error(`${dir.name}/index.ts: parts, but no name they hang off`);
		found.push(...parts.map((p) => `${space}.${p}`));
	}
}

const pages = groups.flatMap((g) => g.pages);
const shown = new Set(pages.flatMap((p) => p.parts));
const problems = [
	...found
		.filter((n) => !shown.has(n) && !owed.includes(n))
		.map((n) => `${n} has no gallery page (src/lib/gallery/pages.ts)`),
	...owed.filter((n) => shown.has(n)).map((n) => `${n} has its page now: take it off \`owed\``),
	...[...shown, ...owed]
		.filter((n) => !found.includes(n))
		.map((n) => `${n} is listed but the kit has no such component`),
	...pages
		.filter((p) => !existsSync(new URL(`${p.path}/+page.svelte`, routes)))
		.map((p) => `/gallery/${p.path} is listed but does not exist`),
	...readdirSync(routes, { withFileTypes: true })
		.filter((d) => d.isDirectory() && !pages.some((p) => p.path === d.name))
		.map((d) => `/gallery/${d.name} exists but is not listed`)
];
if (problems.length) {
	console.error(problems.join('\n'));
	process.exit(1);
}
console.log(`Gallery: ${shown.size} components shown, ${owed.length} still owed a page.`);
