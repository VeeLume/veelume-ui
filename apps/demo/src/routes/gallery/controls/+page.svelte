<script lang="ts">
	import {
		Checkbox,
		RadioGroup,
		Segmented,
		Select,
		Settings,
		Switch,
		type SelectOption
	} from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';

	let a = $state(true);
	let b = $state(false);
	let mode = $state('auto');
	let level = $state('medium');
	let view = $state('list');
	let layout = $state('table');
	let answer = $state('pending');
	let shelf = $state('reading');
	let genre = $state('');
	let edition = $state('pb');
	let goal = $state('all');
	let order = $state('newest');
	let ticked = $state<string[]>(['oil']);

	const surfaces = [
		{ value: 'oil', label: 'Oiled' },
		{ value: 'wax', label: 'Waxed' },
		{ value: 'raw', label: 'Raw' }
	];
	const all = $derived(ticked.length === surfaces.length);

	const shelves: SelectOption[] = [
		{ value: 'want', label: 'Want to read' },
		{ value: 'reading', label: 'Reading' },
		{ value: 'paused', label: 'Paused' },
		{ value: 'read', label: 'Read' },
		{ value: 'dropped', label: 'Dropped' }
	];
	const views: SelectOption[] = [
		{ value: 'list', label: 'List', icon: 'list' },
		{ value: 'table', label: 'Table', icon: 'table' }
	];
	const genres: SelectOption[] = [
		['Fantasy', 'Fiction'],
		['Science fiction', 'Fiction'],
		['Crime', 'Fiction'],
		['Horror', 'Fiction'],
		['Romance', 'Fiction'],
		['Literary', 'Fiction'],
		['Historical', 'Fiction'],
		['Biography', 'Non-fiction'],
		['History', 'Non-fiction'],
		['Science', 'Non-fiction'],
		['Travel', 'Non-fiction'],
		['Essays', 'Non-fiction'],
		['Cookery', 'Non-fiction'],
		['Poetry', 'Other'],
		['Comics', 'Other']
	].map(([label, group]) => ({ value: label.toLowerCase(), label, group }));
	// A score per option: how far each shelf's reading goal is.
	const progress: SelectOption[] = [
		{ value: 'all', label: 'Every shelf' },
		...(
			[
				['Fantasy', 0.82, 'on track'],
				['Crime', 0.55, 'a little late'],
				['Science', 0.31, 'far behind'],
				['Poetry', 0.12, 'not begun']
			] as const
		).map(([label, v, detail]) => ({
			value: label.toLowerCase(),
			label,
			group: 'One shelf',
			meter: v,
			detail,
			tone: (v >= 0.65 ? 'success' : v >= 0.4 ? 'warning' : 'destructive') as SelectOption['tone']
		}))
	];
</script>

<div class="grid max-w-3xl gap-6">
	<div>
		<h1 class="text-lg font-semibold">Switches and choices</h1>
		<p class="text-sm text-muted-foreground">
			What takes effect at once is a switch. What is saved later, or one of several, is a checkbox.
		</p>
	</div>

	<Case title="Switch" note="Off and on, and both while they cannot be changed.">
		<div class="flex items-center gap-4">
			<Switch checked={a} label="First" onchange={(v) => (a = v)} />
			<Switch checked={b} label="Second" onchange={(v) => (b = v)} />
			<Switch checked={false} disabled label="Off, fixed" />
			<Switch checked={true} disabled label="On, fixed" />
		</div>
	</Case>

	<Case
		title="Checkbox"
		note="The words are part of what can be pressed. The box over a group shows when only some of it is ticked."
	>
		<div class="grid gap-6 sm:grid-cols-2">
			<div class="grid content-start gap-2">
				<Checkbox
					label="Every surface"
					checked={all}
					partly={ticked.length > 0}
					onchange={() => (ticked = all ? [] : surfaces.map((s) => s.value))}
				/>
				<div class="grid gap-2 pl-6">
					{#each surfaces as s (s.value)}
						<Checkbox
							label={s.label}
							checked={ticked.includes(s.value)}
							onchange={(next) =>
								(ticked = next ? [...ticked, s.value] : ticked.filter((v) => v !== s.value))}
						/>
					{/each}
				</div>
			</div>
			<div class="grid content-start gap-2">
				<Checkbox
					label="Send a copy to the customer"
					hint="By e-mail, as soon as the order is saved."
					checked={b}
					onchange={(v) => (b = v)}
				/>
				<Checkbox
					label="A label that is so long that it does not fit on one line of a narrow card and goes on below"
					checked
				/>
				<Checkbox label="Off, fixed" disabled />
				<Checkbox label="On, fixed" checked disabled />
			</div>
		</div>
	</Case>

	<Case
		title="Radio buttons"
		note="One of several inside a panel or a form, where all of them should be read. What each one holds can stand at its end."
	>
		<div class="grid gap-6 sm:grid-cols-2">
			<RadioGroup
				label="Sort by"
				options={[
					{ value: 'newest', label: 'Newest first' },
					{ value: 'due', label: 'Due soon', detail: '4' },
					{ value: 'name', label: 'Name' }
				]}
				value={order}
				onchange={(v) => (order = v)}
			/>
			<RadioGroup
				label="Fixed"
				options={shelves.slice(0, 2)}
				value="want"
				disabled
				onchange={() => {}}
			/>
		</div>
	</Case>

	<Case
		title="Segments"
		note="A handful of values that all stay in sight. Not for moving between pages, and not for filters. With icons, or icons alone where they are known."
	>
		<div class="flex flex-wrap items-center gap-4">
			<Segmented
				label="Mode"
				options={[
					{ value: 'auto', label: 'Auto' },
					{ value: 'manual', label: 'Manual' }
				]}
				value={mode}
				onchange={(v) => (mode = v)}
			/>
			<Segmented
				label="Level"
				options={[
					{ value: 'low', label: 'Low' },
					{ value: 'medium', label: 'Medium' },
					{ value: 'high', label: 'High' }
				]}
				value={level}
				onchange={(v) => (level = v)}
			/>
			<Segmented label="View" options={views} value={view} onchange={(v) => (view = v)} />
			<Segmented
				label="Layout"
				iconsOnly
				options={views}
				value={layout}
				onchange={(v) => (layout = v)}
			/>
			<Segmented label="Fixed" options={views} value="list" disabled onchange={() => {}} />
		</div>
	</Case>

	<Case
		title="Segments that mean something"
		note="The chosen one takes the colour of its status, the same as the badge in a list."
	>
		<Segmented
			label="Answer"
			options={[
				{ value: 'pending', label: 'Pending', tone: 'warning' },
				{ value: 'accepted', label: 'Accepted', tone: 'success' },
				{ value: 'declined', label: 'Declined', tone: 'destructive' }
			]}
			value={answer}
			onchange={(v) => (answer = v)}
		/>
	</Case>

	<Case
		title="Select"
		note="More options than fit side by side. From 12 options on the list can be searched, below that typing jumps to a word. Something short can stand at an option's end, and a bar where a score ranks them."
	>
		<div class="flex flex-wrap items-center gap-4">
			<Select options={shelves} value={shelf} label="Shelf" onchange={(v) => (shelf = v)} />
			<Select
				options={genres}
				value={genre}
				label="Genre"
				placeholder="Any genre"
				onchange={(v) => (genre = v)}
			/>
			<Select options={progress} value={goal} label="Goal" onchange={(v) => (goal = v)} />
			<Select options={shelves} value="read" label="Shelf" disabled onchange={() => {}} />
		</div>
	</Case>

	<Case title="Select inside a card that clips" note="The open list is not cut at the card's edge.">
		<div class="h-24 w-72 overflow-hidden rounded-lg border border-border p-3">
			<Select
				options={[
					{ value: 'pb', label: 'Paperback' },
					{ value: 'hb', label: 'Hardback' },
					{ value: 'eb', label: 'E-book' },
					{ value: 'ab', label: 'Audiobook' },
					{ value: 'lp', label: 'Large print' }
				]}
				value={edition}
				label="Edition"
				onchange={(v) => (edition = v)}
			/>
		</div>
	</Case>

	<Case
		title="Rows of settings"
		note="Text from one edge, controls at the other. A control that does not fit beside its label moves below it, as in the narrow box."
	>
		<div class="grid gap-4 sm:grid-cols-[1fr_16rem]">
			{#each ['', 'rounded-md border border-dashed border-border p-3'] as box (box)}
				<div class={box}>
					<Settings.Section title="Notifications">
						<Settings.Row label="Overdue reminders" hint="When a loan falls overdue.">
							<Switch checked={a} label="Overdue reminders" onchange={(v) => (a = v)} />
						</Settings.Row>
						<Settings.Row label="Delivery">
							<Segmented
								label="Delivery"
								options={[
									{ value: 'low', label: 'Rarely' },
									{ value: 'medium', label: 'Daily' },
									{ value: 'high', label: 'At once' }
								]}
								value={level}
								onchange={(v) => (level = v)}
							/>
						</Settings.Row>
					</Settings.Section>
				</div>
			{/each}
		</div>
	</Case>
</div>
