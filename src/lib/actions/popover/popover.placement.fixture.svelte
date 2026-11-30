<script lang="ts">
	import { popover } from "./popover.svelte.js";

	let { open = false }: { open?: boolean } = $props();
</script>

<!-- A positioned anchor (a layer of its own, like a button in a sticky header) at a
known spot, with room for the popover below it. -->
<button
	data-testid="trigger"
	style="position: absolute; left: 150px; top: 300px; width: 80px; height: 30px;"
	use:popover={() => ({ content: "Hello", open, position: "bottom" })}
>
	trigger
</button>
