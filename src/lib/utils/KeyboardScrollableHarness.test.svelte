<script lang="ts">
	import { keyboardScrollable } from "./keyboard-scrollable.js";

	let {
		lines = 40,
		control = false,
		disabled = false,
		hiddenInput = false,
		tabindex,
		overflow = "auto",
		attached = true,
		text,
	}: {
		/** 20px each in a box of 100px: 40 overflow, 1 fits. */
		lines?: number;
		/** A button in the content, one level down... */
		control?: boolean;
		/** ...and whether it is disabled. */
		disabled?: boolean;
		/** An `<input type="hidden">` in the content: a control by its markup only. */
		hiddenInput?: boolean;
		/** The author's own tabindex on the container. */
		tabindex?: number;
		overflow?: "auto" | "scroll" | "hidden" | "visible";
		attached?: boolean;
		/** A text directly in the container, with no element around it, in place of the lines. */
		text?: string;
	} = $props();
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	data-testid="scroller"
	style="height: 100px; overflow: {overflow};"
	{tabindex}
	{@attach attached && keyboardScrollable}
>
	{#if text !== undefined}
		{text}
	{:else}
		<!-- always there, so that the button comes and goes below the container's own children -->
		<div data-testid="toolbar">
			{#if control}
				<button data-testid="control" {disabled}>Control</button>
			{/if}
			{#if hiddenInput}
				<input type="hidden" name="id" value="1" />
			{/if}
		</div>
		{#each { length: lines } as _, i (i)}
			<p style="margin: 0; height: 20px;">Line {i}</p>
		{/each}
	{/if}
</div>
<button data-testid="outside">Outside</button>
