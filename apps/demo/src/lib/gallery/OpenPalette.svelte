<script lang="ts">
	import { Button, getShellContext } from '@veelume/ui';

	let { label }: { label: string } = $props();
	const shell = getShellContext();
</script>

<Button variant="secondary" onclick={() => shell.search?.()}>{label}</Button>
