/** The kit's sources import each other as `./x.js`, which a bundler maps to the
 *  `.ts` file. Node does not, so the tests do it here. Modules with runes go
 *  through Svelte's compiler, as they do in an app. */
import { readFileSync } from 'node:fs';
import { createRequire, registerHooks, stripTypeScriptTypes } from 'node:module';
import { fileURLToPath } from 'node:url';

const { compileModule } = createRequire(import.meta.url)('svelte/compiler');

registerHooks({
	resolve(specifier, context, next) {
		try {
			return next(specifier, context);
		} catch (error) {
			if (!/^\.{1,2}\/.*\.js$/.test(specifier)) throw error;
			return next(specifier.replace(/\.js$/, '.ts'), context);
		}
	},
	load(url, context, next) {
		if (!url.endsWith('.svelte.ts')) return next(url, context);
		const file = fileURLToPath(url);
		const source = stripTypeScriptTypes(readFileSync(file, 'utf8'), { mode: 'transform' });
		const { js } = compileModule(source, { generate: 'client', filename: file });
		return { format: 'module', shortCircuit: true, source: js.code };
	}
});
