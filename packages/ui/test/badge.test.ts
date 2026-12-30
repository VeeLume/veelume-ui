import assert from 'node:assert/strict';
import { test } from 'node:test';
import { badgeLook, resolveStatus, type StatusMap } from '../src/badge/types.ts';

const map: StatusMap = {
	reply: { label: () => 'Reply', tone: 'hue-sky' },
	ok: { label: () => 'Up to date', tone: 'success', dot: true },
	idle: { label: () => 'Off', tone: 'neutral', dot: true },
	paused: { label: () => 'Paused', tone: 'warning', dot: true }
};
const look = (status: string) => badgeLook(resolveStatus(map, status)!);

test('a badge without a dot is filled in its tone', () => {
	assert.match(look('reply').style!, /--hue-sky-tint/);
	assert.doesNotMatch(look('reply').class, /before:/);
	assert.match(badgeLook({ tone: 'success' }).class, /bg-success-tint/);
});

test('a dot has the tone, and the pill does not', () => {
	assert.equal(look('ok').style, '--dot:var(--success)');
	assert.match(look('ok').class, /bg-sunk/);
	assert.doesNotMatch(look('ok').class, /-tint/);
	assert.equal(look('idle').style, '--dot:var(--outline)');
	assert.equal(badgeLook({ tone: 'hue-sky', dot: true }).style, '--dot:var(--hue-sky)');
});

test('only what wants something done is written in its colour', () => {
	assert.match(look('paused').class, /text-warning/);
	assert.match(look('ok').class, /text-muted-foreground/);
});
