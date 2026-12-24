<script lang="ts">
	import Modal from "./Modal.svelte";

	let {
		escape = "none",
	}: {
		/**
		 * What `onEscape` is: not set, the README's `() => (visible = false)` (which
		 * returns `false`, the veto), or a plain veto.
		 */
		escape?: "none" | "sets-visible" | "veto";
	} = $props();

	let visible = $state(false);
	let modal: Modal = $state()!;

	const onEscape = $derived(
		escape === "sets-visible"
			? () => (visible = false)
			: escape === "veto"
				? () => false
				: undefined
	);

	/** Writes the bound value from outside the modal, as an app does. */
	export function set(value: boolean) {
		visible = value;
	}

	export function close() {
		modal.close();
	}
</script>

<button data-testid="show" onclick={() => (visible = true)}>Show</button>
<!-- A press that focuses nothing in any browser, as every press of a button in Safari. -->
<button
	data-testid="show-unfocused"
	onmousedown={(e) => e.preventDefault()}
	onclick={() => (visible = true)}
>
	Show, unfocused
</button>
<output data-testid="visible">{String(visible)}</output>

<Modal bind:this={modal} bind:visible {onEscape}>
	<button data-testid="hide" onclick={() => (visible = false)}>Hide</button>
</Modal>
