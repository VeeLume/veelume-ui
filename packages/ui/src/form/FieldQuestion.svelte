<script lang="ts" generics="T extends Record<string, unknown>">
	/**
	 * At a field whose stored value changed meanwhile: that value, and both ways out.
	 * A warning that only says so leaves the reader to work out the rest. Internal.
	 */
	import Button from '../actions/Button.svelte';
	import { getKitContext } from '../context/index.js';
	import Icon from '../icon/Icon.svelte';
	import type { RecordForm } from './recordForm.svelte.js';
	import type { FieldSpec } from './types.js';

	let { form, field }: { form: RecordForm<T>; field: FieldSpec<T> } = $props();

	const kit = getKitContext();

	/** A field's value in words, whatever kind of field it is. */
	const inWords = $derived.by(() => {
		const f = field;
		const v: unknown = form.theirs(f.name);
		if (f.kind === 'boolean') return v ? kit.labels.yes() : kit.labels.no();
		if (v == null || v === '') return kit.labels.notSet();
		if (f.kind === 'number') return kit.format.number(Number(v) / (f.scale ?? 1), f.format);
		if (f.kind === 'date') return kit.format.date(String(v), 'full');
		if (f.reference) {
			const ref = f.reference;
			const item = ref.items().find((i) => ref.key(i) === String(v));
			return item ? ref.label(item) : String(v);
		}
		return f.options?.find((o) => o.value === v)?.label ?? String(v);
	});
</script>

<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
	<Icon icon="warning" weight="fill" class="text-warning" />
	<p class="min-w-0 flex-1 basis-48 text-sm wrap-break-word">
		{kit.labels.changedElsewhere({ value: inWords })}
	</p>
	<div class="flex flex-wrap gap-2">
		<Button variant="secondary" onclick={() => form.useTheirs(field.name)}>
			{kit.labels.useTheirs()}
		</Button>
		<Button variant="secondary" onclick={() => form.keepMine(field.name)}>
			{kit.labels.keepMine()}
		</Button>
	</div>
</div>
