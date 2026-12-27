<script lang="ts">
	/** How many things want attention, on a navigation entry. */
	let { count, class: klass = '' }: { count: number; class?: string } = $props();
</script>

<span
	class="flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-destructive px-1
	       text-xs font-semibold text-destructive-foreground {klass}">{count > 99 ? '99+' : count}</span
>
