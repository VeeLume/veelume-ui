<script lang="ts">
	/**
	 * The strip that comes while there is no connection, and goes by itself. What
	 * is loaded stays usable. An action that needs the connection is `disabled`
	 * with `kit.labels.needsConnection()` as its `title`.
	 */
	import { getKitContext } from '../context/index.js';
	import { connection } from './connection.svelte.js';
	import Strip from './Strip.svelte';

	const kit = getKitContext();
</script>

{#if !connection.online}
	<Strip tone="warning" icon="offline">{kit.labels.offline()}</Strip>
{/if}
