/**
 * Every word the kit can show, complete in English and German.
 *
 * The set follows the app's message locale, so an app that is in one of the two
 * passes nothing. An app overrides single entries where its own wording
 * differs, and gives the whole set for a third language.
 *
 * Every entry is a FUNCTION, so an app can pass a message function of its own
 * and have it read at call time, never snapshotted at setup.
 *
 * ⚑ No separators and no dashes in any text, and no trailing dots on a hint:
 * one fact, or a sentence. A test refuses them.
 */

export type LabelBag = {
	// ── toolbar ──────────────────────────────────────────────────────────────
	/** Placeholder for the free-text search field. */
	search: () => string;
	/** Trigger that opens the filter popover. */
	filters: () => string;
	/** The same button to a screen reader while filters are on. */
	filtersOn: (a: { count: number }) => string;
	/** Clears every filter back to its neutral value. */
	resetFilters: () => string;
	/** Heading for the sort group inside the filter popover. */
	sort: () => string;
	/** How many rows the current search + filters leave. */
	resultCount: (a: { count: number; written: string }) => string;
	/** A multi-picker's footer: how many are picked so far. */
	selectedCount: (a: { count: number }) => string;
	/** The same, but against the unnarrowed total — shown only while narrowing,
	 *  where the comparison is the information. */
	narrowedCount: (a: { shown: string; total: string }) => string;
	/** Explains what the surface is for — the on-demand `(i)` hint. */
	purpose: () => string;

	// ── view modes ───────────────────────────────────────────────────────────
	viewList: () => string;
	viewTable: () => string;
	/** Collapse the list pane so the record gets the full width. */
	hideList: () => string;
	showList: () => string;
	/** The supporting pane's toggle (and the sheet's scrim); `title` names the
	 *  pane, so a screen reader hears which one. */
	hidePane: (a: { title: string }) => string;
	showPane: (a: { title: string }) => string;
	/** The supporting pane's splitter. Names the double-click, which a seam
	 *  cannot show. */
	resizePane: (a: { title: string }) => string;

	// ── list states ──────────────────────────────────────────────────────────
	loading: () => string;
	/** Nothing matched — distinct from "nothing exists". */
	empty: () => string;
	/** Heading above a read failure. */
	errorTitle: () => string;
	retry: () => string;
	/** Extend a truncated set — shown only when the source has more. */
	loadMore: () => string;
	/** Beside it: the list ends here only because loading stopped. */
	moreExist: () => string;
	/**
	 * How old the data is, never a warning. `when` arrives as words in the
	 * message locale ("5 minutes ago").
	 */
	updatedAt: (a: { when: string }) => string;
	/** Re-read the current set on demand. */
	refresh: () => string;
	/** In place of the age, while that happens. */
	refreshing: () => string;
	/** What was on screen stayed there, but could not be read again. */
	refreshFailed: () => string;
	/** Under `empty`: what the search and the filters hide. `by` names them. */
	hiddenBy: (a: { count: number; shown: string; by: string }) => string;
	clearFilters: () => string;
	allDone: () => string;
	/** Opens what the machine said about a failure. */
	showDetails: () => string;
	hideDetails: () => string;

	// ── why something failed ─────────────────────────────────────────────────
	noConnection: () => string;
	signedOut: () => string;
	notAllowed: () => string;
	/** The strip across the app while there is no connection. */
	offline: () => string;
	/** Why an action is off meanwhile. */
	needsConnection: () => string;

	// ── actions ──────────────────────────────────────────────────────────────
	create: () => string;
	save: () => string;
	cancel: () => string;
	/** Takes what a small panel shows, where nothing is destroyed or sent. */
	ok: () => string;
	/** Empties a picked value (a reference field's ✕). */
	clear: () => string;
	/** ConfirmDialog's default forward label — per-call overrides ("Delete")
	 *  are app content and arrive as props. */
	confirm: () => string;

	/** Accessible name for the `⋮` overflow trigger. */
	moreActions: () => string;
	back: () => string;

	// ── rows ─────────────────────────────────────────────────────────────────
	/** The arrow at a row that holds more rows like itself. */
	rowsUnder: (a: { name: string }) => string;
	/** The foot of a table. */
	total: () => string;
	/** On a heading: how it sorts. */
	sortHint: () => string;
	ascending: () => string;
	descending: () => string;
	columns: () => string;
	/** Back to the columns the page begins with. */
	resetColumns: () => string;
	/** At a value that is typed but not stored. */
	unsaved: () => string;
	/** In a search field that also finds filters. */
	searchOrFilter: () => string;

	// ── wizard ───────────────────────────────────────────────────────────────
	next: () => string;
	finish: () => string;
	skip: () => string;
	/** Footer progress. Exact counts, because a reactive step list makes a
	 *  percentage a moving target. */
	stepCount: (a: { step: number; total: number }) => string;

	// ── compare ──────────────────────────────────────────────────────────────
	/** The matrix's corner cell, naming the attribute column. */
	attribute: () => string;
	/** Nothing selected to compare yet. */
	compareEmpty: () => string;

	// ── workbench tabs ───────────────────────────────────────────────────────
	/** Accessible name for a tab's close button. */
	tabClose: () => string;
	/** Accessible name for a tab's open-in-second-pane button. */
	tabOpenBelow: () => string;
	/** The tooltip of a preview tab, naming the gesture that keeps it. */
	tabPreviewHint: (a: { title: string }) => string;

	// ── shell ────────────────────────────────────────────────────────────────
	/** The settings entry in the rail footer, and the settings pane title. */
	settings: () => string;
	/** What a person needs from every app (`Settings.Accessibility`). */
	accessibility: () => string;
	contrast: () => string;
	/** Under what can follow the device. */
	followsDevice: () => string;
	/** The choice that does. */
	asDevice: () => string;
	contrastNormal: () => string;
	contrastMore: () => string;
	statusColours: () => string;
	statusColoursHint: () => string;
	greenRed: () => string;
	blueOrange: () => string;
	textSize: () => string;
	textNormal: () => string;
	textLarge: () => string;
	textLarger: () => string;
	motion: () => string;
	motionLess: () => string;
	keepMessages: () => string;
	keepMessagesHint: () => string;
	/** Desktop placeholder when no settings category is selected. */
	selectCategory: () => string;
	/** The bottom bar's overflow collector slot. */
	more: () => string;
	/** Accessible name of the navigation: the app's sections. */
	sections: () => string;
	/** Accessible name of a page's or a record's view tabs. */
	views: () => string;
	/** The sidebar's own toggle: names beside the icons, or icons alone. */
	foldSidebar: () => string;
	unfoldSidebar: () => string;
	/** Accessible names of an app's own title bar and of the window's buttons in it. */
	windowBar: () => string;
	windowButtons: () => string;
	minimizeWindow: () => string;
	maximizeWindow: () => string;
	restoreWindow: () => string;
	closeWindow: () => string;
	/** Names the list that leads from one record to another, where the page
	 *  itself has no name to put there. */
	openAnother: () => string;

	// ── notifications ────────────────────────────────────────────────────────
	/** The bell's accessible name and the center's heading. */
	notifications: () => string;
	/** Empties the notification center. */
	clearAll: () => string;
	/** Takes back what was just done. */
	undo: () => string;
	/** Accessible name for a toast's / a center row's close button. */
	dismiss: () => string;
	/** Above several toasts. */
	closeAll: () => string;
	/** The center with no notifications this session. */
	nothingYet: () => string;
	/** The center's live-activity section heading. */
	now: () => string;
	/** The log's heading when it sits below a live-activity section. */
	earlier: () => string;
	/** The bell's accessible name while background work runs. */
	notificationsBusy: () => string;

	// ── values ───────────────────────────────────────────────────────────────
	/** Why a value is not there, in words: never a dash, a dot or a blank. */
	notSet: () => string;
	noneYet: () => string;
	unknown: () => string;
	/** At a place in a chart that has none, which is not zero. */
	noValue: () => string;
	/** An age under a minute, inside a sentence. */
	justNow: () => string;
	/** Opens the rest of a short list. */
	showAll: (a: { count: string }) => string;
	showLess: () => string;
	/** Rows with a line to them that are scrolled out of sight. */
	moreAbove: (a: { count: number }) => string;
	moreBelow: (a: { count: number }) => string;
	/** Takes one thing off a record: the button at a chip's end. */
	removeOne: (a: { name: string }) => string;
	/** What a screen reader hears for a bar that shows a stretch of a scale. */
	fromTo: (a: { from: string; to: string }) => string;
	/** What is left of a whole once its named parts are taken off. */
	rest: () => string;
	/** A list cut short: "Gold, silver and 3 more". */
	andMore: (a: { items: string; count: string }) => string;

	// ── forms ────────────────────────────────────────────────────────────────
	/** At a field whose stored value changed while it was being edited. Not by whom:
	 *  it may have been the reader, on another device. */
	changedElsewhere: (a: { value: string }) => string;
	/** The same, above the fields, saying what is asked of the reader. */
	changedWhileEditing: () => string;
	/** Drops the reader's own change of a field for the stored value. */
	useTheirs: () => string;
	keepMine: () => string;
	/** Where Save was, once everything is stored. */
	saved: () => string;
	saveFailed: () => string;
	/** Save, while there are changes. */
	saveChanges: (a: { count: number }) => string;
	/** At a field that is stored by itself. */
	saving: () => string;
	/** Drops changes that are not stored. */
	discard: () => string;
	/** Beside a label. The fields a form needs carry no mark. */
	optional: () => string;
	/** Marks a value the app worked out, and the way back to it. */
	calculated: () => string;
	useCalculated: () => string;
	/** Under a number field whose text is no number. `example` is in the region's
	 *  own way of writing. */
	notANumber: (a: { example: string }) => string;
	/** On leaving a form with changes: what is open, and staying. */
	unsavedChanges: (a: { count: number }) => string;
	keepEditing: () => string;
	/** A form began with changes from an earlier visit. */
	changesRestored: () => string;
	/** In a list that searches a server, before enough was typed. */
	typeToSearch: () => string;
	searching: () => string;
	searchFailed: () => string;
	remove: () => string;
	/** The column of handles in a list the user puts in order. */
	order: () => string;
	moveOne: (a: { name: string }) => string;
	/** How the handle is used. */
	moveHint: () => string;
	/** Heard after a move. */
	movedTo: (a: { name: string; place: number; count: number }) => string;
	/** In the sheet of a row, where the handle has no room. */
	moveUp: () => string;
	moveDown: () => string;
	/** In the menu of a handle, for those who cannot drag. */
	moveLeft: () => string;
	moveRight: () => string;
	moveFirst: () => string;
	moveLast: () => string;
	placeOf: (a: { place: number; count: number }) => string;
	/** The action that lets the user arrange a dashboard, and what ends it. */
	arrangeCards: () => string;
	arrangeDone: () => string;
	/** Above the cards meanwhile. */
	arrangeHint: () => string;
	/** Puts the cards back as the app has them. */
	arrangeReset: () => string;
	/** On the handle of a card. */
	moveCardHint: () => string;
	/** On its corner. */
	sizeOf: (a: { name: string }) => string;
	sizeHint: () => string;
	cardSize: (a: { columns: number; rows: number }) => string;
	hideOne: (a: { name: string }) => string;
	showOne: (a: { name: string }) => string;
	/** Before the cards that are not on the page. */
	notShown: () => string;
	noCards: () => string;
	yes: () => string;
	no: () => string;

	// ── files ────────────────────────────────────────────────────────────────
	/** The box that takes files, where they can be dragged. */
	dropFiles: (a: { multiple: boolean }) => string;
	/** The same on a touch screen. */
	pickFiles: (a: { multiple: boolean }) => string;
	/** Over a place that takes them, while files are dragged elsewhere and over it. */
	dropHere: () => string;
	letGo: () => string;
	/** What may be added. One of the two may be empty. */
	fileLimits: (a: { kinds: string; most: string }) => string;
	fileGroup: (a: { group: 'image' | 'audio' | 'video' | 'text' }) => string;
	fileRefused: (a: { name: string; count: number }) => string;
	/** Under the first few of many. */
	filesMore: (a: { count: string }) => string;
	/** Why not. */
	fileTooLarge: (a: { most: string }) => string;
	fileWrongKind: (a: { kinds: string }) => string;
	fileOneOnly: () => string;
	fileIsFolder: () => string;

	// ── dates and times ──────────────────────────────────────────────────────
	pickDate: () => string;
	pickTime: () => string;
	previousMonth: () => string;
	nextMonth: () => string;
	previousYear: () => string;
	nextYear: () => string;
	/** A page of twelve years, in the calendar's list of years. */
	earlierYears: () => string;
	laterYears: () => string;
	pickMonth: () => string;
	pickYear: () => string;
	today: () => string;
	hour: () => string;
	minute: () => string;
	/** What stands in for a part of a date not typed yet. */
	dayPart: () => string;
	monthPart: () => string;
	yearPart: () => string;

	// ── keyboard and palette ─────────────────────────────────────────────────
	/** The X of a panel. */
	close: () => string;
	/** An action failed and nobody knows why. */
	didNotWork: () => string;
	/** The palette: pages, records and actions together. */
	searchAll: () => string;
	/** In its field. */
	searchAllHint: () => string;
	/** Kinds of what it finds. */
	actions: () => string;
	pages: () => string;
	/** The settings page that lists them. */
	shortcuts: () => string;
	shortcutsHint: () => string;
	/** Headings on that page: where a shortcut works. */
	everywhere: () => string;
	inLists: () => string;
	/** What the kit’s own keys do. */
	goToSearch: () => string;
	openSettings: () => string;
	nextRegion: () => string;
	previousRegion: () => string;
	/** In a list. */
	keyRows: () => string;
	keyEnds: () => string;
	keyLetters: () => string;
	keyLettersKey: () => string;
	keyOpen: () => string;
	keyMenu: () => string;
	keyUnder: () => string;
	keyMove: () => string;
	keyEdit: () => string;
	/** A key as it is printed on the keyboard. */
	keyName: (a: { key: string }) => string;
};

const englishKeys: Record<string, string> = {
	Control: 'Ctrl',
	Meta: '⌘',
	Alt: 'Alt',
	Shift: 'Shift',
	Delete: 'Del',
	Insert: 'Ins',
	Enter: 'Enter',
	Escape: 'Esc',
	Space: 'Space',
	Home: 'Home',
	End: 'End',
	ContextMenu: 'Menu',
	ArrowUp: '↑',
	ArrowDown: '↓',
	ArrowLeft: '←',
	ArrowRight: '→'
};
const germanKeys: Record<string, string> = {
	Control: 'Strg',
	Meta: '⌘',
	Alt: 'Alt',
	Shift: 'Umschalt',
	Delete: 'Entf',
	Insert: 'Einfg',
	Enter: 'Eingabe',
	Escape: 'Esc',
	Space: 'Leertaste',
	Home: 'Pos1',
	End: 'Ende',
	ContextMenu: 'Menü',
	ArrowUp: '↑',
	ArrowDown: '↓',
	ArrowLeft: '←',
	ArrowRight: '→'
};

export const englishLabels: LabelBag = {
	search: () => 'Search',
	filters: () => 'Filters',
	filtersOn: ({ count }) => `Filters, ${count} on`,
	resetFilters: () => 'Reset',
	sort: () => 'Sort',
	resultCount: ({ count, written }) => `${written} ${count === 1 ? 'result' : 'results'}`,
	selectedCount: ({ count }) => `${count} selected`,
	narrowedCount: ({ shown, total }) => `${shown} of ${total}`,
	purpose: () => 'What is this view for?',
	viewList: () => 'List',
	viewTable: () => 'Table',
	hideList: () => 'Hide list',
	showList: () => 'Show list',
	hidePane: ({ title }) => `Hide ${title}`,
	showPane: ({ title }) => `Show ${title}`,
	resizePane: ({ title }) => `Resize ${title}. Double-click to reset.`,
	loading: () => 'Loading',
	empty: () => 'Nothing matches',
	errorTitle: () => 'Could not load',
	retry: () => 'Try again',
	loadMore: () => 'Load more',
	moreExist: () => 'There are more entries',
	updatedAt: ({ when }) => `Updated ${when}`,
	refresh: () => 'Refresh',
	refreshing: () => 'Refreshing',
	refreshFailed: () => 'Could not refresh',
	hiddenBy: ({ count, shown, by }) =>
		`${shown} ${count === 1 ? 'entry is' : 'entries are'} hidden by ${by}`,
	clearFilters: () => 'Clear filters',
	allDone: () => 'All done',
	showDetails: () => 'Show details',
	hideDetails: () => 'Hide details',
	noConnection: () => 'There is no connection',
	signedOut: () => 'You have been signed out',
	notAllowed: () => 'This is not allowed here',
	offline: () => 'No connection. What is loaded can still be used.',
	needsConnection: () => 'Needs a connection',
	create: () => 'New',
	save: () => 'Save',
	cancel: () => 'Cancel',
	ok: () => 'OK',
	clear: () => 'Clear',
	confirm: () => 'Confirm',
	moreActions: () => 'More actions',
	back: () => 'Back',
	rowsUnder: ({ name }) => `Rows under ${name}`,
	total: () => 'Total',
	sortHint: () => 'Sort. With Shift, sort by this as well',
	ascending: () => 'Ascending',
	descending: () => 'Descending',
	columns: () => 'Columns',
	resetColumns: () => 'Back to the usual columns',
	unsaved: () => 'Not saved yet',
	searchOrFilter: () => 'Search or filter',
	next: () => 'Next',
	finish: () => 'Finish',
	skip: () => 'Skip',
	stepCount: ({ step, total }) => `Step ${step} of ${total}`,
	attribute: () => 'Attribute',
	compareEmpty: () => 'Nothing to compare yet',
	tabClose: () => 'Close tab',
	tabOpenBelow: () => 'Open below',
	tabPreviewHint: ({ title }) => `${title}, a preview. Select it again to keep it.`,
	settings: () => 'Settings',
	accessibility: () => 'Accessibility',
	contrast: () => 'Contrast',
	followsDevice: () => 'System follows this device.',
	asDevice: () => 'System',
	contrastNormal: () => 'Normal',
	contrastMore: () => 'More',
	statusColours: () => 'Good and bad',
	statusColoursHint: () => 'Blue and orange are easier to tell apart with colour blindness.',
	greenRed: () => 'Green and red',
	blueOrange: () => 'Blue and orange',
	textSize: () => 'Text size',
	textNormal: () => 'Normal',
	textLarge: () => 'Large',
	textLarger: () => 'Larger',
	motion: () => 'Motion',
	motionLess: () => 'Less',
	keepMessages: () => 'Keep messages',
	keepMessagesHint: () => 'They stay until you close them.',
	selectCategory: () => 'Select a category',
	more: () => 'More',
	sections: () => 'Sections',
	views: () => 'Views',
	foldSidebar: () => 'Fold the sidebar',
	unfoldSidebar: () => 'Unfold the sidebar',
	windowBar: () => 'Title bar',
	windowButtons: () => 'Window',
	minimizeWindow: () => 'Minimize',
	maximizeWindow: () => 'Maximize',
	restoreWindow: () => 'Restore',
	closeWindow: () => 'Close window',
	openAnother: () => 'Open another',
	notifications: () => 'Notifications',
	clearAll: () => 'Clear all',
	undo: () => 'Undo',
	dismiss: () => 'Dismiss',
	closeAll: () => 'Close all',
	nothingYet: () => 'Nothing yet',
	now: () => 'Now',
	earlier: () => 'Earlier',
	notificationsBusy: () => 'Notifications, work is running',
	notSet: () => 'Not set',
	noneYet: () => 'None yet',
	unknown: () => 'Unknown',
	noValue: () => 'No value',
	justNow: () => 'just now',
	showAll: ({ count }) => `Show all ${count}`,
	showLess: () => 'Show less',
	moreAbove: ({ count }) => `${count} more above`,
	moreBelow: ({ count }) => `${count} more below`,
	removeOne: ({ name }) => `Remove ${name}`,
	fromTo: ({ from, to }) => `${from} to ${to}`,
	rest: () => 'Rest',
	andMore: ({ items, count }) => `${items} and ${count} more`,
	changedElsewhere: ({ value }) => `The stored value is now “${value}”.`,
	changedWhileEditing: () => 'This changed while you were editing. Pick which value to keep.',
	useTheirs: () => 'Use stored',
	keepMine: () => 'Keep mine',
	saved: () => 'Saved',
	saveFailed: () => 'Could not save',
	saveChanges: ({ count }) => (count === 1 ? 'Save 1 change' : `Save ${count} changes`),
	saving: () => 'Saving',
	discard: () => 'Discard',
	optional: () => 'Optional',
	calculated: () => 'Calculated',
	useCalculated: () => 'Use calculated',
	notANumber: ({ example }) => `Enter a number, for example ${example}`,
	unsavedChanges: ({ count }) =>
		count === 1 ? '1 change is not saved' : `${count} changes are not saved`,
	keepEditing: () => 'Keep editing',
	changesRestored: () => 'Your unsaved changes from last time are back',
	typeToSearch: () => 'Type to search',
	searching: () => 'Searching',
	searchFailed: () => 'The search did not work',
	remove: () => 'Remove',
	order: () => 'Order',
	moveOne: ({ name }) => `Move ${name}`,
	moveHint: () => 'Drag, use the up and down arrows, or press for a menu',
	movedTo: ({ name, place, count }) => `${name} is now ${place} of ${count}`,
	moveUp: () => 'Move up',
	moveDown: () => 'Move down',
	moveLeft: () => 'Move left',
	moveRight: () => 'Move right',
	moveFirst: () => 'To the start',
	moveLast: () => 'To the end',
	placeOf: ({ place, count }) => `${place} of ${count}`,
	arrangeCards: () => 'Arrange',
	arrangeDone: () => 'Done',
	arrangeHint: () =>
		'Drag a card by its handle to move it, or by its corner to change its size. Press either for a menu.',
	arrangeReset: () => 'Back to the usual cards',
	moveCardHint: () => 'Drag, use the arrow keys, or press for a menu',
	sizeOf: ({ name }) => `Size of ${name}`,
	sizeHint: () => 'Drag to change the size, or press for all sizes',
	cardSize: ({ columns, rows }) => `${columns} wide and ${rows} high`,
	hideOne: ({ name }) => `Hide ${name}`,
	showOne: ({ name }) => `Show ${name}`,
	notShown: () => 'Not shown',
	noCards: () => 'No cards are shown',
	yes: () => 'Yes',
	no: () => 'No',
	dropFiles: ({ multiple }) =>
		multiple ? 'Drop files here, or pick them' : 'Drop a file here, or pick one',
	pickFiles: ({ multiple }) => (multiple ? 'Pick files' : 'Pick a file'),
	dropHere: () => 'Drop here',
	letGo: () => 'Let go to add',
	fileLimits: ({ kinds, most }) => {
		const what = kinds.charAt(0).toUpperCase() + kinds.slice(1);
		return !most ? what : kinds ? `${what} up to ${most}` : `Up to ${most} each`;
	},
	fileGroup: ({ group }) =>
		({ image: 'images', audio: 'sound files', video: 'videos', text: 'text files' })[group],
	fileRefused: ({ name, count }) =>
		count === 1 ? `${name} was not added` : `${count} files were not added`,
	filesMore: ({ count }) => `And ${count} more`,
	fileTooLarge: ({ most }) => `It is larger than ${most}.`,
	fileWrongKind: ({ kinds }) => `Only ${kinds} can be added here.`,
	fileOneOnly: () => 'Only one file can be added here.',
	fileIsFolder: () => 'A folder cannot be added, only the files in it.',
	pickDate: () => 'Pick a date',
	pickTime: () => 'Pick a time',
	previousMonth: () => 'Previous month',
	nextMonth: () => 'Next month',
	previousYear: () => 'Previous year',
	nextYear: () => 'Next year',
	earlierYears: () => 'Earlier years',
	laterYears: () => 'Later years',
	pickMonth: () => 'Pick a month',
	pickYear: () => 'Pick a year',
	today: () => 'Today',
	hour: () => 'Hour',
	minute: () => 'Minute',
	dayPart: () => 'dd',
	monthPart: () => 'mm',
	yearPart: () => 'yyyy',
	close: () => 'Close',
	didNotWork: () => 'That did not work',
	searchAll: () => 'Search everything',
	searchAllHint: () => 'Find a page, a record or an action',
	actions: () => 'Actions',
	pages: () => 'Pages',
	shortcuts: () => 'Keyboard shortcuts',
	shortcutsHint: () => 'What can be done without the mouse',
	everywhere: () => 'Everywhere',
	inLists: () => 'In lists and tables',
	goToSearch: () => 'Go to the search field',
	openSettings: () => 'Open the settings',
	nextRegion: () => 'Next area of the page',
	previousRegion: () => 'Previous area of the page',
	keyRows: () => 'Another row',
	keyEnds: () => 'First or last row',
	keyLetters: () => 'Jump to a name by typing it',
	keyLettersKey: () => 'A letter',
	keyOpen: () => 'Open the row',
	keyMenu: () => 'What can be done with the row',
	keyUnder: () => 'Show or hide the rows under it',
	keyMove: () => 'Move the row to another place',
	keyEdit: () => 'Edit the row in the table',
	keyName: ({ key }) => englishKeys[key] ?? key
};

export const germanLabels: LabelBag = {
	search: () => 'Suchen',
	filters: () => 'Filter',
	filtersOn: ({ count }) => `Filter, ${count} aktiv`,
	resetFilters: () => 'Zurücksetzen',
	sort: () => 'Sortieren',
	resultCount: ({ count, written }) => `${written} ${count === 1 ? 'Ergebnis' : 'Ergebnisse'}`,
	selectedCount: ({ count }) => `${count} ausgewählt`,
	narrowedCount: ({ shown, total }) => `${shown} von ${total}`,
	purpose: () => 'Wofür ist diese Ansicht?',
	viewList: () => 'Liste',
	viewTable: () => 'Tabelle',
	hideList: () => 'Liste ausblenden',
	showList: () => 'Liste einblenden',
	hidePane: ({ title }) => `${title} ausblenden`,
	showPane: ({ title }) => `${title} einblenden`,
	resizePane: ({ title }) => `Breite ändern: ${title}. Doppelklick setzt sie zurück.`,
	loading: () => 'Laden',
	empty: () => 'Keine Treffer',
	errorTitle: () => 'Konnte nicht geladen werden',
	retry: () => 'Erneut versuchen',
	loadMore: () => 'Mehr laden',
	moreExist: () => 'Es gibt weitere Einträge',
	updatedAt: ({ when }) => `Aktualisiert ${when}`,
	refresh: () => 'Aktualisieren',
	refreshing: () => 'Wird aktualisiert',
	refreshFailed: () => 'Konnte nicht aktualisiert werden',
	hiddenBy: ({ count, shown, by }) =>
		`${shown} ${count === 1 ? 'Eintrag ist' : 'Einträge sind'} ausgeblendet durch ${by}`,
	clearFilters: () => 'Filter aufheben',
	allDone: () => 'Alles erledigt',
	showDetails: () => 'Details anzeigen',
	hideDetails: () => 'Details ausblenden',
	noConnection: () => 'Es gibt keine Verbindung',
	signedOut: () => 'Du wurdest abgemeldet',
	notAllowed: () => 'Das ist hier nicht erlaubt',
	offline: () => 'Keine Verbindung. Was geladen ist, bleibt nutzbar.',
	needsConnection: () => 'Braucht eine Verbindung',
	create: () => 'Neu',
	save: () => 'Speichern',
	cancel: () => 'Abbrechen',
	ok: () => 'OK',
	clear: () => 'Leeren',
	confirm: () => 'Bestätigen',
	moreActions: () => 'Weitere Aktionen',
	back: () => 'Zurück',
	rowsUnder: ({ name }) => `Zeilen unter ${name}`,
	total: () => 'Summe',
	sortHint: () => 'Sortieren. Mit Umschalt zusätzlich danach sortieren',
	ascending: () => 'Aufsteigend',
	descending: () => 'Absteigend',
	columns: () => 'Spalten',
	resetColumns: () => 'Zurück zu den üblichen Spalten',
	unsaved: () => 'Noch nicht gespeichert',
	searchOrFilter: () => 'Suchen oder filtern',
	next: () => 'Weiter',
	finish: () => 'Fertig',
	skip: () => 'Überspringen',
	stepCount: ({ step, total }) => `Schritt ${step} von ${total}`,
	attribute: () => 'Merkmal',
	compareEmpty: () => 'Noch nichts zu vergleichen',
	tabClose: () => 'Tab schließen',
	tabOpenBelow: () => 'Darunter öffnen',
	tabPreviewHint: ({ title }) =>
		`${title}, eine Vorschau. Noch einmal auswählen, um sie zu behalten.`,
	settings: () => 'Einstellungen',
	accessibility: () => 'Barrierefreiheit',
	contrast: () => 'Kontrast',
	followsDevice: () => 'System folgt diesem Gerät.',
	asDevice: () => 'System',
	contrastNormal: () => 'Normal',
	contrastMore: () => 'Mehr',
	statusColours: () => 'Gut und schlecht',
	statusColoursHint: () => 'Blau und Orange sind bei Farbenblindheit leichter zu unterscheiden.',
	greenRed: () => 'Grün und Rot',
	blueOrange: () => 'Blau und Orange',
	textSize: () => 'Schriftgröße',
	textNormal: () => 'Normal',
	textLarge: () => 'Groß',
	textLarger: () => 'Größer',
	motion: () => 'Bewegung',
	motionLess: () => 'Weniger',
	keepMessages: () => 'Meldungen behalten',
	keepMessagesHint: () => 'Sie bleiben, bis du sie schließt.',
	selectCategory: () => 'Kategorie auswählen',
	more: () => 'Mehr',
	sections: () => 'Bereiche',
	views: () => 'Ansichten',
	foldSidebar: () => 'Seitenleiste einklappen',
	unfoldSidebar: () => 'Seitenleiste ausklappen',
	windowBar: () => 'Titelleiste',
	windowButtons: () => 'Fenster',
	minimizeWindow: () => 'Minimieren',
	maximizeWindow: () => 'Maximieren',
	restoreWindow: () => 'Wiederherstellen',
	closeWindow: () => 'Fenster schließen',
	openAnother: () => 'Anderen Eintrag öffnen',
	notifications: () => 'Benachrichtigungen',
	clearAll: () => 'Alle entfernen',
	undo: () => 'Rückgängig',
	dismiss: () => 'Entfernen',
	closeAll: () => 'Alle schließen',
	nothingYet: () => 'Noch nichts',
	now: () => 'Jetzt',
	earlier: () => 'Früher',
	notificationsBusy: () => 'Benachrichtigungen, es läuft etwas',
	notSet: () => 'Nicht gesetzt',
	noneYet: () => 'Noch keine',
	unknown: () => 'Unbekannt',
	noValue: () => 'Kein Wert',
	justNow: () => 'gerade eben',
	showAll: ({ count }) => `Alle ${count} anzeigen`,
	showLess: () => 'Weniger anzeigen',
	moreAbove: ({ count }) => `${count} weitere darüber`,
	moreBelow: ({ count }) => `${count} weitere darunter`,
	removeOne: ({ name }) => `${name} entfernen`,
	fromTo: ({ from, to }) => `${from} bis ${to}`,
	rest: () => 'Rest',
	andMore: ({ items, count }) => `${items} und ${count} weitere`,
	changedElsewhere: ({ value }) => `Gespeichert ist inzwischen „${value}“.`,
	changedWhileEditing: () =>
		'Das hat sich geändert, während du es bearbeitet hast. Wähle, welcher Wert bleibt.',
	useTheirs: () => 'Übernehmen',
	keepMine: () => 'Meinen behalten',
	saved: () => 'Gespeichert',
	saveFailed: () => 'Konnte nicht gespeichert werden',
	saveChanges: ({ count }) =>
		count === 1 ? '1 Änderung speichern' : `${count} Änderungen speichern`,
	saving: () => 'Wird gespeichert',
	discard: () => 'Verwerfen',
	optional: () => 'Optional',
	calculated: () => 'Berechnet',
	useCalculated: () => 'Berechneten Wert nutzen',
	notANumber: ({ example }) => `Eine Zahl eingeben, zum Beispiel ${example}`,
	unsavedChanges: ({ count }) =>
		count === 1 ? '1 Änderung ist nicht gespeichert' : `${count} Änderungen sind nicht gespeichert`,
	keepEditing: () => 'Weiter bearbeiten',
	changesRestored: () => 'Deine ungespeicherten Änderungen vom letzten Mal sind wieder da',
	typeToSearch: () => 'Zum Suchen tippen',
	searching: () => 'Suche läuft',
	searchFailed: () => 'Die Suche hat nicht funktioniert',
	remove: () => 'Entfernen',
	order: () => 'Reihenfolge',
	moveOne: ({ name }) => `${name} verschieben`,
	moveHint: () => 'Ziehen, die Pfeiltasten benutzen oder drücken für ein Menü',
	movedTo: ({ name, place, count }) => `${name} steht jetzt auf Platz ${place} von ${count}`,
	moveUp: () => 'Nach oben',
	moveDown: () => 'Nach unten',
	moveLeft: () => 'Nach links',
	moveRight: () => 'Nach rechts',
	moveFirst: () => 'An den Anfang',
	moveLast: () => 'Ans Ende',
	placeOf: ({ place, count }) => `${place} von ${count}`,
	arrangeCards: () => 'Anordnen',
	arrangeDone: () => 'Fertig',
	arrangeHint: () =>
		'Ziehe eine Karte am Griff, um sie zu verschieben, oder an der Ecke für eine andere Größe. Beide öffnen beim Drücken ein Menü.',
	arrangeReset: () => 'Zurück zu den üblichen Karten',
	moveCardHint: () => 'Ziehen, die Pfeiltasten benutzen oder drücken für ein Menü',
	sizeOf: ({ name }) => `Größe von ${name}`,
	sizeHint: () => 'Ziehen, um die Größe zu ändern, oder drücken für alle Größen',
	cardSize: ({ columns, rows }) => `${columns} breit und ${rows} hoch`,
	hideOne: ({ name }) => `${name} ausblenden`,
	showOne: ({ name }) => `${name} einblenden`,
	notShown: () => 'Nicht angezeigt',
	noCards: () => 'Es werden keine Karten angezeigt',
	yes: () => 'Ja',
	no: () => 'Nein',
	dropFiles: ({ multiple }) =>
		multiple ? 'Dateien hier ablegen oder auswählen' : 'Datei hier ablegen oder auswählen',
	pickFiles: ({ multiple }) => (multiple ? 'Dateien auswählen' : 'Datei auswählen'),
	dropHere: () => 'Hier ablegen',
	letGo: () => 'Loslassen zum Hinzufügen',
	fileLimits: ({ kinds, most }) =>
		!most ? kinds : kinds ? `${kinds} bis ${most}` : `Je Datei bis ${most}`,
	fileGroup: ({ group }) =>
		({ image: 'Bilder', audio: 'Tondateien', video: 'Videos', text: 'Textdateien' })[group],
	fileRefused: ({ name, count }) =>
		count === 1 ? `${name} wurde nicht hinzugefügt` : `${count} Dateien wurden nicht hinzugefügt`,
	filesMore: ({ count }) => `Und ${count} weitere`,
	fileTooLarge: ({ most }) => `Sie ist größer als ${most}.`,
	fileWrongKind: ({ kinds }) => `Hier sind nur ${kinds} erlaubt.`,
	fileOneOnly: () => 'Hier ist nur eine Datei erlaubt.',
	fileIsFolder: () => 'Ein Ordner geht hier nicht, nur die Dateien darin.',
	pickDate: () => 'Datum wählen',
	pickTime: () => 'Uhrzeit wählen',
	previousMonth: () => 'Voriger Monat',
	nextMonth: () => 'Nächster Monat',
	previousYear: () => 'Voriges Jahr',
	nextYear: () => 'Nächstes Jahr',
	earlierYears: () => 'Frühere Jahre',
	laterYears: () => 'Spätere Jahre',
	pickMonth: () => 'Monat wählen',
	pickYear: () => 'Jahr wählen',
	today: () => 'Heute',
	hour: () => 'Stunde',
	minute: () => 'Minute',
	dayPart: () => 'tt',
	monthPart: () => 'mm',
	yearPart: () => 'jjjj',
	close: () => 'Schließen',
	didNotWork: () => 'Das hat nicht geklappt',
	searchAll: () => 'Alles durchsuchen',
	searchAllHint: () => 'Seite, Eintrag oder Aktion finden',
	actions: () => 'Aktionen',
	pages: () => 'Seiten',
	shortcuts: () => 'Tastenkürzel',
	shortcutsHint: () => 'Was ohne Maus geht',
	everywhere: () => 'Überall',
	inLists: () => 'In Listen und Tabellen',
	goToSearch: () => 'Zum Suchfeld',
	openSettings: () => 'Einstellungen öffnen',
	nextRegion: () => 'Nächster Bereich der Seite',
	previousRegion: () => 'Vorheriger Bereich der Seite',
	keyRows: () => 'Andere Zeile',
	keyEnds: () => 'Erste oder letzte Zeile',
	keyLetters: () => 'Zu einem Namen springen, indem man ihn tippt',
	keyLettersKey: () => 'Ein Buchstabe',
	keyOpen: () => 'Zeile öffnen',
	keyMenu: () => 'Was sich mit der Zeile tun lässt',
	keyUnder: () => 'Zeilen darunter zeigen oder verbergen',
	keyMove: () => 'Zeile an einen anderen Platz bringen',
	keyEdit: () => 'Zeile in der Tabelle bearbeiten',
	keyName: ({ key }) => germanKeys[key] ?? key
};

/** The kit's own set for a message locale; English for a language it lacks. */
export const labelsFor = (locale: string): LabelBag =>
	/^de\b/i.test(locale) ? germanLabels : englishLabels;
