// The settings categories, in display order — stibu's pattern: adding a
// setting is one entry here plus one small page under routes/settings/<id>/.
import type { SettingsCategory } from '@veelume/ui';

export const settingsCategories: SettingsCategory[] = [
	{
		id: 'general',
		label: 'General',
		description: 'Onboarding and startup',
		icon: 'tools',
		path: '/settings/general'
	},
	{
		id: 'appearance',
		label: 'Appearance',
		description: 'Theme and density',
		icon: 'appearance',
		path: '/settings/appearance'
	},
	{
		id: 'language',
		label: 'Language',
		description: 'UI language — formatting stays German on purpose',
		icon: 'language',
		path: '/settings/language'
	}
];
