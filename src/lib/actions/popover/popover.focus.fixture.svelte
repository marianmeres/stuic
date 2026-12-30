<script lang="ts">
	import { popover } from "./popover.svelte.js";

	let {
		id,
		forceFallback = false,
		onShow,
		onHide,
		onfocusout,
	}: {
		id: string;
		forceFallback?: boolean;
		onShow?: () => void;
		onHide?: () => void;
		onfocusout?: () => void;
	} = $props();

	let content = $state<HTMLDivElement>();
</script>

<!-- Content that takes the focus when it is shown, and tells when it loses it. -->
{#snippet body()}
	<div
		bind:this={content}
		data-testid="content"
		tabindex="-1"
		style="width: 200px;"
		{onfocusout}
	>
		Hello
	</div>
{/snippet}

<button
	data-testid="trigger"
	style="position: absolute; left: 150px; top: 300px; width: 80px; height: 30px;"
	use:popover={() => ({
		id,
		content: { snippet: body },
		forceFallback,
		onShow: () => {
			content?.focus();
			onShow?.();
		},
		onHide,
	})}
>
	trigger
</button>
