// Navigation model. Components read `nav.groups` / `nav.bottomItems` and never
// build routes themselves, so adding a destination is one edit here.
//
// The types are the kit's: redeclaring them locally worked by structural
// accident and was drift waiting to happen (`activeNavPath` had already been
// copied in whole).
import { notifications, type NavGroup, type NavItem } from '@veelume/ui';

/** The library: the demo's own domain, over all three transports. */
const library: NavItem[] = [
	{ label: 'Home', icon: 'home', path: '/home' },
	// The Catalog archetype — derive + overlay, the demo's real domain.
	{ label: 'Catalog', icon: 'library', path: '/catalog' },
	// Archetype B — scoped by year, the counterpart to the unscoped catalog.
	{ label: 'Loans', icon: 'export', path: '/loans' },
	// Archetype E — one record, no list. Root minus two children.
	{ label: 'Preferences', icon: 'adjust', path: '/preferences' }
];

/** The kit to look at: in use, and part by part. */
const showcase: NavItem[] = [
	{ label: 'Workshop', icon: 'tools', path: '/workshop' },
	{ label: 'Gallery', icon: 'appearance', path: '/gallery' }
];

const tests: NavItem[] = [
	// A test rig, not domain. Delete once the real surfaces cover the same ground.
	{ label: 'Probes', icon: 'test', path: '/probes' },
	// The extreme case: 1.5M entries, every predicate server-stage. An
	// instrument, not a showcase.
	{ label: 'Stress', icon: 'measure', path: '/stress' }
];

/** Not in `groups` — settings lives in the rail footer, and behind More on a phone. */
export const settingsItem: NavItem = {
	label: 'Settings',
	icon: 'settings',
	path: '/settings'
};

/** The same for the bell in the rail's header. */
export const notificationsItem: NavItem = {
	label: 'Notifications',
	icon: 'notifications',
	path: '/notifications',
	badge: () => notifications.unread || null
};

class Nav {
	get groups(): NavGroup[] {
		return [{ items: showcase }, { label: 'Tests', items: [...library, ...tests] }];
	}

	get items(): NavItem[] {
		return this.groups.flatMap((g) => g.items);
	}
}

export const nav = new Nav();
