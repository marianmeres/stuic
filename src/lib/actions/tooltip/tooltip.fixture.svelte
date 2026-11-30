<script lang="ts">
	import { tooltip, type TooltipPosition } from "./tooltip.svelte.js";

	let { position = "top" }: { position?: TooltipPosition } = $props();
</script>

<!-- A positioned anchor (a layer of its own, like a button in a sticky header) at a
known spot, with room for the tooltip on every side. -->
<button
	data-testid="anchor"
	style="position: absolute; left: 150px; top: 300px; width: 80px; height: 30px;"
	use:tooltip={() => ({ content: "Tip text", position })}
>
	anchor
</button>
