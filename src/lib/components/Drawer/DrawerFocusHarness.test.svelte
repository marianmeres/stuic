<script lang="ts">
	import Drawer from "./Drawer.svelte";

	let {
		body = "controls",
		transitionDuration = 0,
	}: {
		/**
		 * - `controls`: a button in the panel
		 * - `text`: a text taller than the panel, and no control
		 */
		body?: "controls" | "text";
		/** Above 0 the panel is still in the document, with the focus in it, while it closes. */
		transitionDuration?: number;
	} = $props();

	let visible = $state(false);
	let drawer: Drawer = $state()!;

	/** Writes the bound value from outside any event handler. */
	export function set(value: boolean) {
		visible = value;
	}

	export function setOpener(opener: HTMLElement) {
		drawer.setOpener(opener);
	}
</script>

<input data-testid="elsewhere" aria-label="elsewhere" />
<button data-testid="show" onclick={() => (visible = true)}>Show</button>
<!-- A press that focuses nothing in any browser, as every press of a button in Safari. -->
<button
	data-testid="show-unfocused"
	onmousedown={(e) => e.preventDefault()}
	onclick={() => (visible = true)}
>
	Show, unfocused
</button>
<button data-testid="open" onclick={() => drawer.open()}>Open</button>

<Drawer
	bind:this={drawer}
	bind:visible
	onEscape={() => (visible = false)}
	{transitionDuration}
>
	{#if body === "controls"}
		<button data-testid="inside">Inside</button>
	{:else}
		<div data-testid="text" style="height: 3000px;">A long text</div>
	{/if}
</Drawer>
