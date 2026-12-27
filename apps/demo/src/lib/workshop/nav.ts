/** The workshop's sections. One is added with every screen that is built. */
import {
	matchesText,
	type Format,
	type Found,
	type NavGroup,
	type NavItem,
	type SettingsCategory
} from '@veelume/ui';
import { titleOf } from './appointments';
import { appointments, appointmentHref } from './appointments.svelte';
import { house } from './house.svelte';
import { dayFromNow, isLate } from './orders';
import { isShort, materials, needs, sumOf } from './stock.svelte';
import { orders, root } from './store.svelte';
import { supplierHref, suppliers } from './suppliers.svelte';

function shortOnes() {
	const wanted = needs();
	return materials.all.filter((m) => isShort(m, sumOf(wanted.get(m.name)))).length;
}

export const groups: NavGroup[] = [
	{
		items: [
			{ label: 'Overview', icon: 'home', path: root, exact: true },
			{
				label: 'Orders',
				icon: 'tasks',
				path: `${root}/orders`,
				badge: () => (house.now.count_late && orders.all.filter(isLate).length) || null
			},
			{
				label: 'Stock',
				icon: 'stock',
				path: `${root}/stock`,
				badge: () => (house.now.count_short && shortOnes()) || null
			},
			{ label: 'Suppliers', icon: 'company', path: `${root}/suppliers` },
			{
				label: 'Planning',
				icon: 'calendar',
				path: `${root}/planning/appointments`,
				pages: [
					{
						label: 'Appointments',
						path: `${root}/planning/appointments`,
						icon: 'calendar',
						count: () =>
							appointments.all.filter((a) => !a.off && !a.done && a.day === dayFromNow(0)).length ||
							null
					},
					{ label: 'Who is busy', path: `${root}/planning/people`, icon: 'people' },
					{ label: 'How long it takes', path: `${root}/planning/time`, icon: 'clock' }
				]
			}
		]
	},
	{ label: 'The kit', items: [{ label: 'Gallery', icon: 'appearance', path: '/gallery' }] }
];

export const settingsRoot = `${root}/settings`;
export const settingsItem: NavItem = { label: 'Settings', icon: 'settings', path: settingsRoot };
export const settingsPages: SettingsCategory[] = [
	{
		id: 'you',
		label: 'You and this device',
		description: 'Who you are, theme, density and accessibility',
		icon: 'account',
		path: `${settingsRoot}/you`
	},
	{
		id: 'shop',
		label: 'Workshop',
		description: 'Name, opening hours, working time',
		icon: 'shop',
		path: `${settingsRoot}/shop`
	},
	{
		id: 'prices',
		label: 'Prices',
		description: 'What an hour costs, VAT, time to pay',
		icon: 'money',
		path: `${settingsRoot}/prices`
	},
	{
		id: 'reminders',
		label: 'Reminders',
		description: 'What is counted, and messages',
		icon: 'notifications',
		path: `${settingsRoot}/reminders`
	}
];

export async function findRecords(query: string, f: Format): Promise<Found[]> {
	await Promise.all([
		orders.prefetch(),
		materials.prefetch(),
		suppliers.prefetch(),
		appointments.prefetch()
	]);
	const found: Found[] = orders.all
		.filter((o) => matchesText(`${o.title} ${o.customer} ${o.id}`, query))
		.map((o) => ({
			key: o.id,
			label: o.title,
			detail: `${o.id} for ${o.customer}`,
			icon: 'document',
			kind: 'Orders',
			href: `${root}/orders/${o.id}`
		}));
	return [
		...found,
		...materials.all
			.filter((m) => matchesText(`${m.name} ${m.id} ${m.shelf}`, query))
			.map((m) => ({
				key: m.id,
				label: m.name,
				detail: `Shelf ${m.shelf}`,
				icon: 'stock' as const,
				kind: 'Stock',
				href: `${root}/stock/${m.id}`
			})),
		...suppliers.all
			.filter((s) => matchesText(`${s.name} ${s.town}`, query))
			.map((s) => ({
				key: s.id,
				label: s.name,
				detail: s.town || undefined,
				icon: 'company' as const,
				kind: 'Suppliers',
				href: supplierHref(s.id)
			})),
		...appointments.all
			.filter((a) => a.day >= dayFromNow(0) && matchesText(titleOf(a), query))
			.map((a) => ({
				key: a.id,
				label: titleOf(a),
				detail: f.date(a.day, 'weekday'),
				icon: 'calendar' as const,
				kind: 'Appointments',
				href: appointmentHref(a.id)
			})),
		...suppliers.all.flatMap((s) =>
			s.people
				.filter((p) => matchesText(`${p.name} ${p.job}`, query))
				.map((p) => ({
					key: p.id,
					label: p.name,
					detail: `${p.job}, ${s.name}`,
					icon: 'person' as const,
					kind: 'People',
					href: supplierHref(s.id, 'people')
				}))
		)
	];
}
