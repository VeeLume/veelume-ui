import assert from 'node:assert/strict';
import { test } from 'node:test';
import { englishLabels, germanLabels, labelsFor } from '../src/context/labels.ts';
import { createFormat, hourCycleOf } from '../src/format/index.ts';

const now = new Date(2026, 11, 16, 14, 20).getTime();
const make = (message: string, formatting = message) =>
	createFormat(
		{ message, formatting },
		() => labelsFor(message),
		() => now
	);
const en = make('en-GB');
const de = make('de-DE');

/** Intl separates with several kinds of space; which one is not the point. */
const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, ' ');

test('numbers and money', () => {
	assert.equal(en.number(3880120), '3,880,120');
	assert.equal(de.number(3880120), '3.880.120');
	assert.equal(plain(en.money(1234.56)), '€1,234.56');
	assert.equal(plain(de.money(1234.56)), '1.234,56 €');
	assert.equal(plain(de.money(1234.56, 'EUR', 0)), '1.235 €');
	assert.equal(plain(de.amount(12.5, 'kg')), '12,5 kg');
	assert.match(en.amount(3, 'kg'), /\u00a0/, 'a number stays with its unit');
});

test('a change is signed, with a true minus', () => {
	assert.equal(en.change(0.27), '+27%');
	assert.equal(en.change(-0.15), '\u221215%');
	assert.equal(en.change(0), '0%');
	assert.equal(plain(de.change(-0.155, 1)), '\u221215,5 %');
	assert.equal(en.number(-3), '\u22123');
});

test('a date shows its year only when it is not this one', () => {
	assert.equal(en.date(new Date(2026, 11, 3)), '3 Dec');
	assert.equal(en.date(new Date(2025, 11, 3)), '3 Dec 2025');
	assert.equal(en.date(new Date(2026, 11, 3), 'full'), '3 Dec 2026');
	assert.equal(de.date(new Date(2026, 11, 3)), '03.12.');
	assert.equal(de.date(new Date(2026, 11, 3), 'full'), '03.12.2026');
	assert.equal(de.date(new Date(2026, 11, 3), 'month'), 'Dezember 2026');
	assert.equal(en.time(now), '14:20');
	assert.equal(de.time(new Date(2026, 0, 1, 2, 5)), '02:05');
});

test('a bare day is that day in every time zone', () => {
	assert.equal(en.date('2026-04-05'), '5 Apr');
});

test('ages', () => {
	const ago = (ms: number) => now - ms;
	const [s, m, h, d] = [1000, 60_000, 3_600_000, 86_400_000];
	assert.equal(en.age(ago(10 * s)), 'just now');
	assert.equal(en.age(ago(50 * s)), '1 minute ago');
	assert.equal(en.age(ago(5 * m)), '5 minutes ago');
	assert.equal(en.age(ago(59.6 * m)), '1 hour ago');
	assert.equal(en.age(ago(3 * h)), '3 hours ago');
	assert.equal(en.age(ago(15 * h)), 'yesterday', 'by calendar day, not by 24 hours');
	assert.equal(en.age(ago(3 * d)), '3 days ago');
	assert.equal(en.age(ago(10 * d)), '6 Dec');
	assert.equal(en.age(now + 2 * h), 'in 2 hours');
	assert.equal(de.age(ago(5 * m)), 'vor 5 Minuten');
	assert.equal(de.age(ago(10 * s)), 'gerade eben');
});

test('words follow the language, figures the region', () => {
	const mixed = make('en', 'de-DE');
	assert.equal(mixed.age(now - 300_000), '5 minutes ago');
	assert.equal(mixed.number(1234.5), '1.234,5');
	assert.equal(mixed.date(new Date(2025, 0, 2)), '02.01.2025');
	assert.equal(mixed.date(new Date(2026, 11, 2), 'month'), 'December 2026');
	// Its own options too: a name is a word, a figure is the region's.
	assert.equal(mixed.date(new Date(2026, 9, 2), { month: 'short' }), 'Oct');
	assert.equal(mixed.date(new Date(2026, 9, 2), { day: '2-digit', month: '2-digit' }), '02.10.');
	assert.equal(mixed.date(new Date(2026, 11, 2), 'weekday'), 'Wed 02.12.');
	assert.match(make('de', 'en-GB').date(new Date(2026, 11, 2)), /Dez/);
});

test('durations take their two largest units', () => {
	assert.equal(plain(de.duration(2 * 3_600_000 + 15 * 60_000 + 7000)), '2 Std. 15 Min.');
	assert.equal(plain(de.duration(2 * 86_400_000 + 5000)), '2 Tg.');
	assert.equal(plain(de.duration(0)), '0 Sek.');
});

test('lists are sentences', () => {
	assert.equal(en.list(['Gold']), 'Gold');
	assert.equal(en.list(['Gold', 'tin', 'iron']), 'Gold, tin and iron');
	assert.equal(en.list(['Gold', 'tin', 'iron', 'lead']), 'Gold, tin and 2 more');
	assert.equal(en.list(['Gold', 'tin', 'iron', 'lead'], true), 'Gold, tin, iron and lead');
	assert.equal(de.list(['Gold', 'Zinn', 'Eisen', 'Blei']), 'Gold, Zinn und 2 weitere');
});

test('the hour cycle comes from the region', () => {
	assert.equal(hourCycleOf('de-DE'), 24);
	assert.equal(hourCycleOf('en-US'), 12);
});

test('no text strings facts together, uses a dash or trails off', () => {
	const args = {
		count: 3,
		shown: 1,
		total: 2,
		step: 1,
		title: 'X',
		when: 'X',
		items: 'X',
		value: 'X',
		key: 'Home',
		name: 'X',
		group: 'image',
		kinds: 'X',
		most: 'X'
	};
	for (const [language, labels] of Object.entries({ englishLabels, germanLabels })) {
		for (const [key, label] of Object.entries(labels)) {
			const text = (label as (a: typeof args) => string)(args);
			assert.ok(text.trim(), `${language}.${key} is empty`);
			assert.doesNotMatch(text, /[·•—–…|]|\.\.\./, `${language}.${key}: ${text}`);
		}
	}
});
