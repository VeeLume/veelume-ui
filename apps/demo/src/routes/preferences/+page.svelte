<script lang="ts">
	/**
	 * Archetype E: one record as the whole surface. The record form with nothing
	 * around it but the bar its Save stands in. The backend stores the record as
	 * one whole, so its changes are saved together.
	 */
	import { invoke } from '@tauri-apps/api/core';
	import {
		Actions,
		LeaveGuard,
		PageBody,
		Page,
		PageHeader,
		RecordForm,
		Surface,
		storedValue,
		createCollection,
		createRecordForm,
		getKitContext,
		recordFormActions,
		type FieldSpec
	} from '@veelume/ui';
	import type { Preferences } from '$lib/fixtures/prefs';

	const kit = getKitContext();

	const prefs = createCollection<Preferences, string>({
		keyOf: (p) => p.id,
		fetchAll: () => invoke('prefs_list'),
		write: {
			semantics: 'replace',
			save: (_id, body) => invoke('prefs_save', { body })
		}
	});

	const form = createRecordForm<Preferences>({
		record: () => prefs.byKey('me'),
		save: (patch) => prefs.save('me', patch),
		keep: 'preferences',
		checks: {
			display_name: (v) => (v.trim() ? null : 'Enter a name'),
			default_loan_days: (v) => (v > 0 ? null : 'Enter at least 1 day'),
			fine_per_day_cents: (v) => (v != null && v >= 0 ? null : 'Enter 0 or more')
		}
	});
	const saving = recordFormActions(form, kit);

	const fields: FieldSpec<Preferences>[] = [
		{ name: 'display_name', label: 'Display name', kind: 'text', section: 'Identity' },
		{ name: 'notes', label: 'Notes', kind: 'textarea', section: 'Identity', optional: true },
		{
			name: 'default_loan_days',
			label: 'Loan period',
			kind: 'number',
			unit: 'days',
			half: true,
			section: 'Lending',
			format: { maximumFractionDigits: 0 }
		},
		{
			name: 'fine_per_day_cents',
			label: 'Fine per day',
			kind: 'number',
			half: true,
			section: 'Lending',
			// Stored in cents, edited in euros — the record shape keeps its units
			// and the user never sees them.
			scale: 100,
			format: { style: 'currency', currency: 'EUR' }
		},
		{
			name: 'preferred_format',
			label: 'Preferred format',
			kind: 'select',
			section: 'Lending',
			options: [
				{ value: 'hardcover', label: 'Hardcover' },
				{ value: 'paperback', label: 'Paperback' },
				{ value: 'ebook', label: 'E-book' }
			]
		},
		{
			name: 'notify_overdue',
			label: 'Overdue reminders',
			kind: 'boolean',
			section: 'Lending',
			hint: 'Remind me when a loan falls overdue.'
		}
	];

	// Whether the preview is docked open on a wide window — a per-device view
	// preference, so it survives a reload. The narrow-window sheet keeps its
	// own state inside the kit.
	const previewOpen = storedValue<boolean>(
		'veelume-ui-demo:preferences.previewOpen',
		true,
		(v): v is boolean => typeof v === 'boolean'
	);
	// Its dragged width, same reasoning; `null` is the kit's default.
	const previewWidth = storedValue<number | null>(
		'veelume-ui-demo:preferences.previewWidth',
		null,
		(v): v is number | null => v === null || (typeof v === 'number' && v > 0)
	);

	const DAY = 86_400_000;
	const preview = $derived.by(() => {
		if (!form.record) return null;
		const v = form.value;
		return {
			due: kit.format.date(new Date(Date.now() + v.default_loan_days * DAY), {
				dateStyle: 'full'
			}),
			late: [3, 7, 14].map((days) => ({
				days,
				fine: kit.format.number((days * v.fine_per_day_cents) / 100, {
					style: 'currency',
					currency: 'EUR'
				})
			})),
			remind: v.notify_overdue
		};
	});
</script>

<LeaveGuard {form} />

<!-- The pane beside the record shows what the edit MEANS. It reads `form.value`,
     the record with the unsaved draft laid over it, so it moves while you type. -->
<Surface.Supporting
	title="Loan preview"
	open={previewOpen.value}
	onopen={(next) => (previewOpen.value = next)}
	width={previewWidth.value}
	onresize={(next) => (previewWidth.value = next)}
>
	{#snippet main()}
		<Page>
			<PageHeader title="Preferences">
				{#snippet actions()}
					<Actions primary={saving.primary} secondary={saving.secondary} />
				{/snippet}
			</PageHeader>
			<PageBody>
				{#if form.record}
					<RecordForm {form} {fields} placement="host" />
				{:else}
					<p class="text-sm text-muted-foreground">{kit.labels.loading()}</p>
				{/if}
			</PageBody>
		</Page>
	{/snippet}

	{#snippet pane()}
		{#if preview}
			<dl class="grid gap-4 text-sm">
				<div>
					<dt class="text-muted-foreground">A loan started today is due</dt>
					<dd class="font-medium">{preview.due}</dd>
				</div>
				{#each preview.late as l (l.days)}
					<div>
						<dt class="text-muted-foreground">Returned {l.days} days late</dt>
						<dd class="font-medium">{l.fine}</dd>
					</div>
				{/each}
				<div>
					<dt class="text-muted-foreground">Overdue reminder</dt>
					<dd class="font-medium">{preview.remind ? 'sent on the due date' : 'never sent'}</dd>
				</div>
			</dl>
		{:else}
			<p class="text-sm text-muted-foreground">{kit.labels.loading()}</p>
		{/if}
	{/snippet}
</Surface.Supporting>
