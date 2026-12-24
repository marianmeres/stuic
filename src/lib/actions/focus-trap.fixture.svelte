<script lang="ts">
	import { focusTrap, type FocusTrapOptions } from "./focus-trap.js";

	type Kind =
		| "plain"
		| "unfocusable-edges"
		| "late-control"
		| "radios-last"
		| "radios-first"
		| "radios-unchecked"
		| "scroller-last"
		| "scroller-first"
		| "scroller-around-first"
		| "scroller-opted-out"
		| "summary-last"
		| "shadow-last"
		| "no-controls"
		| "inner-first"
		| "inner-middle"
		| "own-tab";

	let {
		enabled = true,
		autoFocusFirst = true,
		trap,
		kind = "plain",
		lateDisabled = true,
		containerTabindex = -1,
	}: {
		enabled?: boolean;
		autoFocusFirst?: boolean;
		/** The options object as is, in place of `{ enabled, autoFocusFirst }`. */
		trap?: FocusTrapOptions;
		kind?: Kind;
		/** `late-control`: whether the last button is (still) disabled. */
		lateDisabled?: boolean;
		/** -1 (as `Backdrop` has it): the container can hold the focus. 0: it is a Tab stop. */
		containerTabindex?: number;
	} = $props();

	// A control that keeps the Tab key for itself, as the `typeahead` action does when it
	// accepts a suggestion.
	function ownTab(el: HTMLElement) {
		const onKeydown = (e: KeyboardEvent) => {
			if (e.key === "Tab") e.preventDefault();
		};
		el.addEventListener("keydown", onKeydown);
		return { destroy: () => el.removeEventListener("keydown", onKeydown) };
	}

	// An element with Tab stops of its own that no selector from outside sees.
	function shadowButtons(el: HTMLElement) {
		const root = el.attachShadow({ mode: "open" });
		root.innerHTML = `<button id="one">One</button><button id="two">Two</button>`;
	}
</script>

<button data-testid="before">Before</button>
<!-- -1 (the default): the container itself can hold the focus, as `Backdrop` can. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	use:focusTrap={trap ?? { enabled, autoFocusFirst }}
	data-testid="trap"
	tabindex={containerTabindex}
>
	{#if kind === "plain"}
		<!-- A minimal focusable set to exercise the trap's auto-focus + Tab wrap-around. -->
		<button data-testid="first">First</button>
		<input data-testid="middle" type="text" />
		<button data-testid="last">Last</button>
	{:else if kind === "unfocusable-edges"}
		<!-- Controls by their markup, none of which takes the focus, on both sides. -->
		<input type="hidden" name="token" value="x" />
		<button style="display: none">Not rendered</button>
		<div inert><button>Inert</button></div>
		<button data-testid="first">First</button>
		<input data-testid="middle" type="text" />
		<button data-testid="last">Last</button>
		<fieldset disabled><button>Disabled by its fieldset</button></fieldset>
		<button style="visibility: hidden">Invisible</button>
		<div hidden><button>Hidden</button></div>
	{:else if kind === "late-control"}
		<!-- Enabling the button changes an attribute and no child list. -->
		<button data-testid="first">First</button>
		<input data-testid="middle" type="text" />
		<button data-testid="last" disabled={lateDisabled}>Last</button>
	{:else if kind === "radios-last"}
		<button data-testid="first">First</button>
		<input type="radio" name="size" value="s" aria-label="S" />
		<input
			type="radio"
			name="size"
			value="m"
			aria-label="M"
			data-testid="picked"
			checked
		/>
		<input type="radio" name="size" value="l" aria-label="L" />
	{:else if kind === "radios-first"}
		<input type="radio" name="size" value="s" aria-label="S" />
		<input
			type="radio"
			name="size"
			value="m"
			aria-label="M"
			data-testid="picked"
			checked
		/>
		<input type="radio" name="size" value="l" aria-label="L" />
		<button data-testid="last">Last</button>
	{:else if kind === "radios-unchecked"}
		<button data-testid="first">First</button>
		<input type="radio" name="size" value="s" aria-label="S" data-testid="radio-s" />
		<input type="radio" name="size" value="m" aria-label="M" data-testid="radio-m" />
	{:else if kind === "scroller-last"}
		<button data-testid="first">First</button>
		<div data-testid="scroller" style="height: 60px; overflow: auto;">
			<div style="height: 400px;">Long text</div>
		</div>
	{:else if kind === "scroller-first"}
		<div data-testid="scroller" style="height: 60px; overflow: auto;">
			<div style="height: 400px;">Long text</div>
		</div>
		<button data-testid="first">First</button>
		<button data-testid="last">Last</button>
	{:else if kind === "scroller-around-first"}
		<div data-testid="scroller" style="height: 60px; overflow: auto;">
			<button data-testid="first">First</button>
			<div style="height: 400px;">Long text</div>
		</div>
		<button data-testid="last">Last</button>
	{:else if kind === "scroller-opted-out"}
		<!-- As the list of `CommandMenu` is: the arrow keys work it, the Tab key passes it. -->
		<button data-testid="first">First</button>
		<div data-testid="scroller" tabindex="-1" style="height: 60px; overflow: auto;">
			<div style="height: 400px;">Long text</div>
		</div>
	{:else if kind === "shadow-last"}
		<!-- The host overflows too, without being a scroll container. -->
		<button data-testid="first">First</button>
		<div data-testid="host" style="height: 10px;" use:shadowButtons></div>
	{:else if kind === "summary-last"}
		<button data-testid="first">First</button>
		<details>
			<summary data-testid="last">More</summary>
			<button>Inside the closed details</button>
		</details>
	{:else if kind === "no-controls"}
		<div data-testid="inner" tabindex="-1">Nothing here takes the Tab key</div>
	{:else if kind === "inner-first"}
		<!-- What `ModalDialog` focuses with `noAutoFocus`: no Tab stop, before the controls. -->
		<div data-testid="inner" tabindex="-1">Heading</div>
		<button data-testid="first">First</button>
		<button data-testid="last">Last</button>
	{:else if kind === "inner-middle"}
		<button data-testid="first">First</button>
		<div data-testid="inner" tabindex="-1">Heading</div>
		<button data-testid="last">Last</button>
	{:else if kind === "own-tab"}
		<button data-testid="first">First</button>
		<input data-testid="last" type="text" use:ownTab />
	{/if}
</div>
<button data-testid="outside">Outside</button>
