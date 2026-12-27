/**
 * What an icon means, and the Phosphor glyph that draws it.
 *
 * A view asks for `delete`, not for a bin: the glyph behind a meaning changes
 * here and nowhere else. The names match the native kit's.
 *
 * After adding one, run `pnpm icons`, which writes `glyphs.ts`; a test fails
 * while the two disagree. A meaning belongs here when a second app would use it.
 * What only one app has (a ship, a mineral) is that app's own icon: every
 * `icon` prop takes a component as well.
 */
export const meanings = {
	// Places and navigation
	home: 'house',
	/** Several things at a glance. */
	dashboard: 'squares-four',
	settings: 'gear',
	/** The user's own account. */
	account: 'user',
	/** Colours, theme, density. */
	appearance: 'palette',
	language: 'translate',
	desktop: 'monitor',
	/** Shortcuts, typing. */
	keyboard: 'keyboard',
	/** More places or actions than fit. */
	more: 'dots-three',
	back: 'arrow-left',
	forward: 'arrow-right',
	/** The period or page before, and after. */
	previous: 'caret-left',
	next: 'caret-right',
	/** Opens a row's detail or the next level. */
	open: 'caret-right',
	/** Opens a closed section downwards. */
	expand: 'caret-down',
	collapse: 'caret-up',
	/** Leaves the app for a web page. */
	external: 'arrow-square-out',
	link: 'link',
	/** The list or navigation at the side; solid while it is open. */
	sidebar: 'sidebar-simple',
	list: 'list',
	table: 'table',
	map: 'map-pin',
	web: 'globe',
	library: 'books',

	// Finding and arranging
	search: 'magnifying-glass',
	filter: 'funnel',
	/** Several values to set at once. */
	adjust: 'sliders-horizontal',
	sort: 'arrows-down-up',
	ascending: 'sort-ascending',
	descending: 'sort-descending',
	/** On the heading a table is sorted by. */
	sortedUp: 'caret-up',
	sortedDown: 'caret-down',
	columns: 'columns',
	/** Takes a row by its handle to move it. */
	drag: 'dots-six-vertical',
	/** The corner that is pulled to change a size. */
	resize: 'notches',

	// Acting
	add: 'plus',
	remove: 'minus',
	close: 'x',
	/** Ends work that is running. Solid: never the X, which hides things. */
	stop: 'square',
	start: 'play',
	refresh: 'arrows-clockwise',
	edit: 'pencil-simple',
	/** Back to the value it had by itself. */
	reset: 'arrow-counter-clockwise',
	delete: 'trash',
	copy: 'copy',
	pin: 'push-pin',
	bookmark: 'bookmark-simple',
	favourite: 'star',
	flag: 'flag',
	export: 'export',
	download: 'download-simple',
	upload: 'upload-simple',
	attach: 'paperclip',
	reply: 'arrow-bend-up-left',
	undo: 'arrow-u-up-left',
	redo: 'arrow-u-up-right',
	show: 'eye',
	hide: 'eye-slash',
	archive: 'archive',

	// Things
	calendar: 'calendar-blank',
	clock: 'clock',
	history: 'clock-counter-clockwise',
	key: 'key',
	folder: 'folder',
	image: 'image',
	/** An order, an invoice, a report. */
	document: 'file-text',
	spreadsheet: 'file-xls',
	mail: 'envelope-simple',
	phone: 'phone',
	message: 'chat-circle',
	notifications: 'bell',
	/** A supplier, a business customer. */
	company: 'buildings',
	/** Someone the app keeps a record of. */
	person: 'user-circle',
	people: 'users',
	stock: 'package',
	shop: 'storefront',
	delivery: 'truck',
	money: 'coins',
	percent: 'percent',
	chart: 'chart-bar',
	tasks: 'list-checks',
	/** A value the app worked out. */
	calculated: 'calculator',
	data: 'database',
	tools: 'wrench',
	developer: 'terminal-window',
	test: 'flask',
	measure: 'gauge',
	light: 'sun',
	dark: 'moon',

	// States
	done: 'check',
	success: 'check-circle',
	warning: 'warning',
	failed: 'x-circle',
	info: 'info',
	help: 'question',
	locked: 'lock-simple',
	offline: 'wifi-slash',
	/** Work is running; `Spinner` turns it. */
	loading: 'circle-notch'
} as const;

export type IconName = keyof typeof meanings;
export type IconWeight = 'regular' | 'fill';
