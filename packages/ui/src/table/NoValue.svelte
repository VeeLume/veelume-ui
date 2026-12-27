<script lang="ts">
	/** An empty place in a table: a dash to look at, "Not set" to listen to. Internal. */
	import { getKitContext } from '../context/index.js';
	import { NO_VALUE } from './types.js';

	const kit = getKitContext();
</script>

<span aria-hidden="true">{NO_VALUE}</span><span class="sr-only">{kit.labels.notSet()}</span>
