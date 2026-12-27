<script lang="ts">
	/** Which columns a table shows, under the headings the page gives them. Their order
	 *  stays the page's, and the first one always shows. Internal. */
	import { getKitContext } from '../context/index.js';
	import Checkbox from '../form/Checkbox.svelte';
	import Icon from '../icon/Icon.svelte';
	import Popup from '../popup/Popup.svelte';
	import TextButton from '../actions/TextButton.svelte';
	import { choosable, type Column } from '../table/types.js';
	import { getSurfaceContext } from './context.js';

	const s = getSurfaceContext();
	const kit = getKitContext();
	let open = $state(false);

	const groups = $derived(choosable(s.allColumns));
	const shown = $derived(s.columns.map((c) => c.id));
	const usual = $derived(s.allColumns.every((c, i) => i === 0 || !c.off === shown.includes(c.id)));

	function set(columns: readonly Column<never>[], on: boolean) {
		const ids = columns.map((c) => c.id);
		s.choose?.(on ? [...shown, ...ids] : shown.filter((id) => !ids.includes(id)));
	}
</script>

{#if s.choose}
	<div class="relative shrink-0">
		<button
			type="button"
			class="vk-control grid size-(--control) place-items-center rounded-md border border-input bg-field
			       transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring
			       focus-visible:outline-none"
			aria-expanded={open}
			aria-label={kit.labels.columns()}
			data-tip={kit.labels.columns()}
			onclick={() => (open = !open)}
		>
			<Icon icon="columns" size="control" />
		</button>
		<Popup
			{open}
			onclose={() => (open = false)}
			align="end"
			label={kit.labels.columns()}
			class="w-64 p-3"
		>
			{#each groups as g (g.name)}
				{@const on = g.columns.filter((c) => shown.includes(c.id)).length}
				<div class="mb-2">
					{#if g.name}
						<Checkbox
							label={g.name}
							checked={on === g.columns.length}
							partly={on > 0}
							onchange={(next) => set(g.columns as never, next)}
							class="py-1 font-medium"
						/>
					{/if}
					<div class={g.name ? 'pl-6' : ''}>
						{#each g.columns as c (c.id)}
							<Checkbox
								label={c.label}
								checked={shown.includes(c.id)}
								onchange={(next) => set([c] as never, next)}
								class="py-1"
							/>
						{/each}
					</div>
				</div>
			{/each}
			{#if !usual}
				<div class="border-t border-border pt-2 text-sm">
					<TextButton
						onclick={() =>
							s.choose?.(s.allColumns.filter((c, i) => i === 0 || !c.off).map((c) => c.id))}
						>{kit.labels.resetColumns()}</TextButton
					>
				</div>
			{/if}
		</Popup>
	</div>
{/if}
