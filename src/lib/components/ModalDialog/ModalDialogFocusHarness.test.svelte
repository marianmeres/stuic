<script lang="ts">
	// What the dialog holds decides which element `showModal()` focuses, so the test picks
	// the body by name. The scroll containers are sized inline: these tests load no CSS.
	//
	// The second dialog is a sibling of the first, as an app-level `AlertConfirmPrompt` is:
	// until its own `showModal()` it is outside the open one, and so inert.
	import ModalDialog from "./ModalDialog.svelte";

	let {
		body = "form",
		...rest
	}: {
		/**
		 * - `form`: a scroll container that overflows, with the first control in it, after
		 *   a hidden input (it matches `input`, and refuses the focus)
		 * - `text`: a scroll container that overflows with no control in it, then a button
		 * - `autofocus`: two fields, the second one has `autofocus`
		 * - `wrapper`: a field inside an element with `tabindex="-1"`
		 * - `bare`: text, and no control in the dialog at all
		 */
		body?: "form" | "text" | "autofocus" | "wrapper" | "bare";
		[key: string]: unknown;
	} = $props();

	let dialog = $state<ModalDialog>();
	let over = $state<ModalDialog>();

	/** Opens the first dialog from outside any event handler. */
	export function open() {
		dialog?.open();
	}

	const SCROLLER = "height: 100px; overflow: auto;";
	const TALL = "height: 900px;";
</script>

<input data-testid="elsewhere" aria-label="elsewhere" />
<button data-testid="opener" onclick={() => dialog?.open()}>
	<span data-testid="opener-label">open</span>
</button>

<ModalDialog bind:this={dialog} {...rest}>
	{#if body === "form"}
		<div data-testid="scroller" style={SCROLLER}>
			<input type="hidden" name="id" value="1" />
			<input data-testid="first" aria-label="first" />
			<div style={TALL}></div>
		</div>
	{:else if body === "text"}
		<div data-testid="scroller" style={SCROLLER}>
			<div style={TALL}>text</div>
		</div>
	{:else if body === "bare"}
		<p data-testid="bare">text</p>
	{:else if body === "wrapper"}
		<div data-testid="wrapper" tabindex="-1">
			<input data-testid="first" aria-label="first" />
		</div>
	{:else}
		<input data-testid="first" aria-label="first" />
		<!-- svelte-ignore a11y_autofocus -->
		<input data-testid="marked" aria-label="marked" autofocus />
	{/if}
	{#if body !== "bare"}
		<button data-testid="open-over" onclick={() => over?.open()}>open another</button>
	{/if}
</ModalDialog>

<ModalDialog bind:this={over}>
	<div data-testid="over-scroller" style={SCROLLER}>
		<input data-testid="over-first" aria-label="over first" />
		<div style={TALL}></div>
	</div>
</ModalDialog>
