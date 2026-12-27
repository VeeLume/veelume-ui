<script lang="ts">
	/**
	 * A plain word about the thing: Oak, Brass, Oiled. Grey and square, so it is
	 * never taken for a status, and never pressed; that is a `Chip`.
	 */
	let { label, class: klass = '' }: { label: string; class?: string } = $props();
</script>

<span
	class="inline-flex h-5 max-w-full min-w-0 items-center rounded-sm bg-secondary px-1.5 text-xs
	       text-muted-foreground {klass}"><span class="truncate">{label}</span></span
>
