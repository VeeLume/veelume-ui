/**
 * What the gallery shows, and which of the kit's components each page covers.
 *
 * `parts` is checked: `scripts/gallery.mjs` reads the kit's own index files and
 * fails `just check` when a public component is on no page. `owed` is the list
 * of those still missing, and may only shrink.
 *
 * Imports nothing, so the script can read it without a build.
 */
export type GalleryPage = {
	path: string;
	label: string;
	parts: readonly string[];
	/** Fills the whole area, as a page of an app does. */
	bleed?: boolean;
	/** In `@veelume/ui/lab`: not settled, may still change in any version. */
	lab?: boolean;
};

export type GalleryGroup = { label: string; pages: readonly GalleryPage[] };

export const groups: readonly GalleryGroup[] = [
	{
		label: 'Foundations',
		pages: [
			{ path: 'colour', label: 'Colour', parts: [] },
			{ path: 'sizes', label: 'Sizes and type', parts: [] },
			{ path: 'icons', label: 'Icons', parts: ['Icon'] },
			{ path: 'values', label: 'Values and texts', parts: [] },
			{ path: 'accessibility', label: 'Accessibility', parts: ['Settings.Accessibility'] }
		]
	},
	{
		label: 'Actions and status',
		pages: [
			{
				path: 'actions',
				label: 'Buttons and bars',
				parts: ['Button', 'Actions', 'ActionMenu', 'Bar']
			},
			{
				path: 'badge',
				label: 'Badges, tags and chips',
				parts: ['StatusBadge', 'Tag', 'Chip', 'Chips']
			},
			{
				path: 'notify',
				label: 'Notifications and undo',
				parts: ['Notify.Bell', 'Notify.Center', 'Notify.List', 'Notify.Toasts']
			}
		]
	},
	{
		label: 'States',
		pages: [
			{ path: 'progress', label: 'Loading', parts: ['Skeleton', 'Loading', 'Progress', 'Age'] },
			{
				path: 'empty',
				label: 'Nothing to show',
				parts: ['NothingYet', 'NothingMatches', 'AllDone', 'NeedsPermission', 'Placeholder']
			},
			{ path: 'failed', label: 'Failures', parts: ['Failed', 'FailedPart'] },
			{ path: 'notices', label: 'Notices', parts: ['Notice', 'Strip', 'OfflineStrip'] }
		]
	},
	{
		label: 'Cards and figures',
		pages: [
			{
				path: 'card',
				label: 'Cards',
				parts: ['Card', 'LeadCard', 'Section', 'ShortList', 'Facts', 'PageBody']
			},
			{
				path: 'dashboard',
				label: 'Start pages',
				bleed: true,
				parts: ['Dashboard', 'FigureCard', 'FigureSwitch']
			},
			{ path: 'figures', label: 'Figures', parts: ['Figure', 'Figures'] },
			{
				path: 'bars',
				label: 'Bars',
				parts: [
					'ShareBar',
					'ShareBars',
					'StackedBar',
					'RangeBars',
					'RangeBar',
					'RangeAxis',
					'StepProgress'
				]
			},
			{ path: 'charts', label: 'Charts', parts: ['BarChart', 'LineChart', 'Sparkline'] },
			{ path: 'distribution', label: 'How it spreads', parts: ['Distribution', 'HeatGrid'] },
			{ path: 'links', label: 'Lines between two lists', lab: true, parts: ['Links'] }
		]
	},
	{
		label: 'Forms',
		pages: [
			{ path: 'fields', label: 'Fields', parts: ['Field', 'TextInput', 'SearchField'] },
			{ path: 'number', label: 'Numbers', parts: ['NumberInput'] },
			{ path: 'date', label: 'Date and time', parts: ['DateInput', 'TimeInput'] },
			{
				path: 'controls',
				label: 'Switches and choices',
				parts: [
					'Switch',
					'Checkbox',
					'RadioGroup',
					'Segmented',
					'Select',
					'Settings.Section',
					'Settings.Row'
				]
			},
			{ path: 'slider', label: 'Slider', lab: true, parts: ['Slider'] },
			{ path: 'combobox', label: 'Combobox', parts: ['Combobox'] },
			{ path: 'files', label: 'Files', parts: ['FileDrop'] },
			{ path: 'picker', label: 'Picker', parts: ['Picker', 'PickerDialog'] },
			{ path: 'form', label: 'Record form', parts: ['RecordForm'] },
			{ path: 'as-you-go', label: 'Saved as you go', parts: [] },
			{ path: 'leaving', label: 'Leaving a form', parts: ['LeaveGuard'] },
			{ path: 'rows', label: 'Editable rows', parts: ['EditableRows'] }
		]
	},
	{
		label: 'Lists and records',
		pages: [
			{ path: 'list', label: 'List', parts: ['Surface.Root', 'Surface.List'] },
			{ path: 'list-header', label: 'List header', parts: ['Surface.ListHeader'] },
			{ path: 'toolbar', label: 'Toolbar', parts: ['Surface.Toolbar'] },
			{ path: 'table', label: 'Table', parts: [] },
			{ path: 'under', label: 'Rows under rows', parts: [] },
			{ path: 'tiles', label: 'Tiles', parts: [] },
			{ path: 'filters', label: 'Filters', parts: ['Surface.FilterButton', 'Surface.FilterField'] },
			{ path: 'compare', label: 'Compare', parts: ['Compare'] },
			{ path: 'scrolling', label: 'Scrolling to something', parts: [] }
		]
	},
	{
		label: 'Pages',
		pages: [
			{
				path: 'frame',
				label: 'Page frame',
				bleed: true,
				parts: [
					'Shell.Root',
					'Shell.Rail',
					'Shell.Content',
					'Shell.BottomBar',
					'Shell.Brand',
					'Page',
					'NavRail',
					'BottomNav',
					'Settings.Root',
					'Settings.List',
					'Settings.Page',
					'Settings.Placeholder'
				]
			},
			{ path: 'app-shell', label: 'App shell', bleed: true, parts: ['AppShell'] },
			{ path: 'window-bar', label: 'Window bar', bleed: true, parts: ['Shell.WindowBar'] },
			{ path: 'header', label: 'Page header', parts: ['PageHeader', 'ViewTabs'] },
			{ path: 'split', label: 'Split', parts: ['Surface.Split'] },
			{ path: 'supporting', label: 'Supporting pane', parts: ['Surface.Supporting'] },
			{
				path: 'tabstrip',
				label: 'Tabs and panes',
				parts: [
					'Surface.TabStrip',
					'Surface.Tab',
					'Surface.Panes',
					'Surface.Pane',
					'Surface.PaneBody'
				]
			},
			{
				path: 'shell-footer',
				label: 'Sidebar footers',
				parts: ['Shell.SettingsFooter', 'Shell.AccountFooter']
			},
			{ path: 'wizard', label: 'Wizard', parts: ['Wizard', 'WizardDialog'] }
		]
	},
	{
		label: 'Overlays and keyboard',
		pages: [
			{ path: 'tips', label: 'Tooltips and explanations', parts: ['Explain'] },
			{ path: 'menus', label: 'Menus', parts: ['ContextMenu'] },
			{ path: 'popup', label: 'Popup', parts: ['Popup'] },
			{ path: 'sheet', label: 'Sheets', parts: ['Sheet'] },
			{ path: 'dialog', label: 'Dialogs', parts: ['Dialog', 'ConfirmDialog'] },
			{ path: 'palette', label: 'Search everything', parts: ['Shell.Palette'] },
			{ path: 'keyboard', label: 'Keyboard', parts: ['Settings.Shortcuts'] }
		]
	}
];

/** Public components no page shows yet. Take one off when it gets its page. */
export const owed: readonly string[] = [];
