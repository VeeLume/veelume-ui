/** What the palette finds of the demo's own: works and loans, whatever page is open. */
import { invoke } from '@tauri-apps/api/core';
import { matchesText, type Found } from '@veelume/ui';
import type { Edition } from './fixtures/library.js';
import type { Loan } from './fixtures/loans.js';

const YEARS = ['2026', '2025', '2024'];

export async function findRecords(query: string): Promise<Found[]> {
	const [editions, ...years] = await Promise.all([
		invoke<Edition[]>('editions_list'),
		...YEARS.map((year) => invoke<Loan[]>('loans_list', { year }))
	]);
	const works = new Map(editions.map((e) => [e.work_id, e]));
	return [
		...[...works.values()]
			.filter((e) => matchesText(`${e.work_title} ${e.author}`, query))
			.map((e) => ({
				key: `work:${e.work_id}`,
				label: e.work_title,
				detail: e.author,
				icon: 'library' as const,
				kind: 'Catalog',
				href: `/catalog?work=${e.work_id}`
			})),
		...years.flatMap((loans, i) =>
			loans
				.filter((l) => matchesText(`${l.title} ${l.borrower}`, query))
				.map((l) => ({
					key: `loan:${l.id}`,
					label: l.title,
					detail: `${l.borrower} in ${YEARS[i]}`,
					icon: 'export' as const,
					kind: 'Loans',
					href: `/loans?year=${YEARS[i]}&id=${l.id}`
				}))
		)
	];
}
