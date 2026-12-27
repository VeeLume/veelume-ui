import assert from 'node:assert/strict';
import { test } from 'node:test';
import { glyphs } from '../src/icon/glyphs.ts';
import { meanings } from '../src/icon/meanings.ts';

test('every meaning has its glyph, and no glyph is left over (else run `pnpm icons`)', () => {
	assert.deepEqual(Object.keys(glyphs).sort(), [...new Set(Object.values(meanings))].sort());
	for (const [name, weights] of Object.entries(glyphs)) {
		assert.equal(weights.length, 2, name);
		assert.notEqual(weights[0], weights[1], name);
	}
});
