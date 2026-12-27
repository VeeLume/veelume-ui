<script lang="ts">
	/**
	 * Takes files: dropped onto it, or picked with a press.
	 *
	 * Alone it is a box that says so. Around something, a list of documents or a whole
	 * view, it is that part of the page that takes them: it shows itself as soon as a
	 * file is dragged into the window, and `box` adds the box under what is there, for
	 * while there is nothing yet. It brings the inset of a `Section` then.
	 *
	 * What does not fit is refused here, by name and with the reason, whichever way it
	 * came. The app gets the rest and shows how far they are, with a `Progress` each.
	 *
	 * On a touch screen nothing is dragged, so there the box only speaks of picking.
	 * `pick()` is for a button elsewhere: `bind:this`, and the button calls it.
	 */
	import type { Snippet } from 'svelte';
	import { getKitContext } from '../context/index.js';
	import { getFieldContext } from '../form/field.js';
	import Icon from '../icon/Icon.svelte';
	import Notice from '../state/Notice.svelte';
	import { dragged, takeDrops, type Dropped } from './dragged.svelte.js';
	import { kindsOf, sortFiles, type RefusedFile } from './types.js';

	let {
		onfiles,
		accept = undefined,
		multiple = true,
		most = undefined,
		box = undefined,
		disabled = false,
		class: klass = '',
		children
	}: {
		/** Those that fit, never none. */
		onfiles: (files: File[]) => void;
		/** Endings and groups: `.pdf,.docx,image/*`. The box says them. */
		accept?: string;
		multiple?: boolean;
		/** The most one file may have, in bytes. */
		most?: number;
		/** The box to press. On its own it is always there. */
		box?: boolean;
		disabled?: boolean;
		class?: string;
		children?: Snippet;
	} = $props();

	const kit = getKitContext();
	const field = getFieldContext();
	const uid = $props.id();

	let element = $state<HTMLElement | null>(null);
	let input = $state<HTMLInputElement | null>(null);
	let refused = $state.raw<RefusedFile[]>([]);

	export function pick() {
		input?.click();
	}

	function take({ files, folders }: Dropped) {
		const sorted = sortFiles(files, { accept, multiple, most }, folders);
		refused = sorted.refused;
		if (sorted.taken.length) onfiles(sorted.taken);
	}
	$effect(() => {
		if (element && !disabled) return takeDrops(element, take);
	});

	const near = $derived(dragged.on && !disabled);
	const over = $derived(near && dragged.over === element);

	const kinds = $derived(
		kit.format.list(
			kindsOf(accept, (group) => kit.labels.fileGroup({ group })),
			true
		)
	);
	const limit = $derived(most === undefined ? '' : kit.format.bytes(most));
	const limits = $derived(kinds || limit ? kit.labels.fileLimits({ kinds, most: limit }) : '');
	const reason = (f: RefusedFile) =>
		f.why === 'folder'
			? kit.labels.fileIsFolder()
			: f.why === 'kind'
				? kit.labels.fileWrongKind({ kinds })
				: f.why === 'size'
					? kit.labels.fileTooLarge({ most: limit })
					: kit.labels.fileOneOnly();
	/** More would push away what the page is about. */
	const NAMED = 5;
</script>

<div
	bind:this={element}
	class="relative min-w-0 {children ? 'min-h-full' : 'grid gap-(--gap)'} {klass}"
>
	<input
		bind:this={input}
		type="file"
		hidden
		{accept}
		{multiple}
		{disabled}
		onchange={(e) => {
			take({ files: [...(e.currentTarget.files ?? [])], folders: new Set() });
			// Or the same file could not be picked again.
			e.currentTarget.value = '';
		}}
	/>

	{#if refused.length}
		<div class={children ? 'p-(--pad)' : ''}>
			<Notice
				tone="destructive"
				title={kit.labels.fileRefused({ name: refused[0].name, count: refused.length })}
				onclose={() => (refused = [])}
			>
				{#if refused.length === 1}
					{reason(refused[0])}
				{:else}
					<ul class="mt-1 grid gap-1">
						{#each refused.slice(0, NAMED) as f, i (i)}
							<li>
								<span class="block font-semibold">{f.name}</span>
								{reason(f)}
							</li>
						{/each}
						{#if refused.length > NAMED}
							<li>
								{kit.labels.filesMore({ count: kit.format.number(refused.length - NAMED) })}
							</li>
						{/if}
					</ul>
				{/if}
			</Notice>
		</div>
	{/if}

	{@render children?.()}

	{#if box ?? !children}
		<div class={children ? 'p-(--pad)' : ''}>
			<button
				type="button"
				id={field?.id}
				{disabled}
				aria-describedby={field?.note ?? (limits ? `${uid}-limits` : undefined)}
				onclick={pick}
				class="flex w-full flex-col items-center gap-1 rounded-md border border-dashed px-(--pad)
				       py-6 text-center text-sm focus-visible:ring-2 focus-visible:ring-ring
				       focus-visible:outline-none disabled:text-muted-foreground
				       {over
					? 'border-ring bg-muted'
					: field?.invalid
						? 'border-destructive'
						: 'border-outline enabled:hover:bg-muted disabled:border-border'}"
			>
				<Icon icon="upload" size={24} class="mb-1 {over ? '' : 'text-muted-foreground'}" />
				<span class="font-semibold">
					{#if over}
						{kit.labels.letGo()}
					{:else}
						<span class="pointer-coarse:hidden">{kit.labels.dropFiles({ multiple })}</span>
						<span class="hidden pointer-coarse:inline">{kit.labels.pickFiles({ multiple })}</span>
					{/if}
				</span>
				{#if limits}
					<span id="{uid}-limits" class="text-balance text-muted-foreground">{limits}</span>
				{/if}
			</button>
		</div>
	{/if}

	{#if near && children}
		<div
			class="pointer-events-none absolute inset-1 z-20 rounded-md border-2 border-dashed
			       {over ? 'border-ring bg-card/85' : 'border-outline'}"
		>
			<!-- In sight on a long page as well. -->
			<div class="sticky top-0 grid h-full max-h-[60vh] place-items-center">
				<p
					class="flex items-center gap-2 rounded-md border border-border bg-popover px-3 py-2 text-sm
					       font-semibold text-popover-foreground"
				>
					<Icon icon="upload" />
					{over ? kit.labels.letGo() : kit.labels.dropHere()}
				</p>
			</div>
		</div>
	{/if}
</div>
