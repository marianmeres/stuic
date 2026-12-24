<script lang="ts" module>
	import type { Snippet } from "svelte";

	/**
	 * Return type of `Modal`'s `onEscape` handler.
	 *
	 * Resolve to `false` to VETO the Escape-close and keep the modal open; any
	 * other value (including `undefined`) closes as before. May be async — the
	 * modal stays open until the returned promise resolves.
	 */
	export type EscapeVeto = void | boolean | Promise<void | boolean>;

	export interface Props {
		/**
		 * Bindable. `true` opens the modal and `false` closes it; it also turns `false`
		 * when the modal closes on its own (`close()`, Escape, a click outside).
		 */
		visible?: boolean;
		children: Snippet;
		header?: Snippet;
		footer?: Snippet;
		/** Classes for the inner container (constrains content width) */
		classInner?: string;
		class?: string;
		classHeader?: string;
		classMain?: string;
		classFooter?: string;
		classDialog?: string;
		/** ID reference for aria-labelledby */
		labelledby?: string;
		/** ID reference for aria-describedby */
		describedby?: string;
		el?: HTMLDivElement;
		/**
		 * Called when Escape is pressed while the modal is open.
		 * Return (or resolve to) `false` to VETO the close and keep the modal
		 * open; any other value (incl. `undefined`) closes as before. May be
		 * async — the modal stays open until the returned promise resolves.
		 */
		onEscape?: () => EscapeVeto;
		/** Disable body scroll lock when modal is open */
		noScrollLock?: boolean;
		/** Disable close on backdrop / outside click */
		noClickOutsideClose?: boolean;
	}
</script>

<script lang="ts">
	import ModalDialog from "../ModalDialog/ModalDialog.svelte";
	import { keyboardScrollable } from "../../utils/keyboard-scrollable.js";
	import { twMerge } from "../../utils/tw-merge.js";

	let {
		visible = $bindable(false),
		children,
		header,
		footer,
		classInner,
		class: classProp,
		classHeader,
		classMain,
		classFooter,
		classDialog,
		labelledby,
		describedby,
		el = $bindable(),
		onEscape,
		noScrollLock = false,
		noClickOutsideClose = false,
	}: Props = $props();

	let modalDialog: ModalDialog = $state()!;

	export function close() {
		modalDialog.close();
	}

	export function open(openerOrEvent?: null | HTMLElement | MouseEvent) {
		modalDialog.open(openerOrEvent);
		visible = true;
	}

	export function setOpener(opener?: null | HTMLElement) {
		modalDialog.setOpener(opener);
	}

	export function visibility() {
		return modalDialog.visibility();
	}

	// Sync the `visible` prop with ModalDialog, both ways: `true` from outside opens the
	// dialog, `false` closes it. A close that starts inside (`close()`, Escape, a click
	// outside) sets `visible` to false in `handlePreClose`, while the dialog is still on
	// its way out: the `close()` here is a no-op then (ModalDialog guards the re-entry).
	$effect(() => {
		const isOpen = modalDialog?.visibility().visible;
		if (visible && !isOpen) modalDialog?.open();
		else if (!visible && isOpen) modalDialog?.close();
	});

	function handlePreClose() {
		visible = false;
		// return undefined to allow close
	}

	function handlePreEscapeClose() {
		// Forward to ModalDialog.preEscapeClose, which closes only when the result
		// is !== false and already awaits it — so an async veto is honoured and a
		// `false` return keeps the modal open (preClose sets visible = false only
		// when the close is actually allowed to proceed).
		return onEscape?.();
	}
</script>

<ModalDialog
	bind:this={modalDialog}
	ariaLabelledby={labelledby}
	ariaDescribedby={describedby}
	{noScrollLock}
	{noClickOutsideClose}
	preEscapeClose={handlePreEscapeClose}
	preClose={handlePreClose}
	class={twMerge(
		"bg-transparent size-full md:size-auto pointer-events-none",
		classDialog
	)}
>
	<div
		bind:this={el}
		class={twMerge(
			"overflow-x-hidden overflow-y-hidden flex flex-col",
			"w-full md:w-3xl md:max-w-[calc(100vw-2rem)]",
			"h-full md:h-auto md:min-h-48 md:max-h-[80dvh]",
			"pointer-events-auto",
			classInner
		)}
	>
		<div
			class={twMerge(
				"stuic-modal",
				"flex flex-col overflow-hidden",
				"w-full flex-1",
				classProp
			)}
		>
			{#if header}
				<div class={twMerge("header", classHeader)}>
					{@render header()}
				</div>
			{/if}
			<!--
				`relative`: the body is the scroll container, so it is also the containing
				block of what is positioned inside it. Without it an `absolute` element
				with no positioned ancestor of its own (a `Honeypot`, anything `sr-only`)
				is placed from ModalDialog's `.box`, which scrolls too: the body does not
				clip it, and far down a long body it gives the dialog a second scrollbar
				that scrolls the whole modal away. `classMain="static"` opts out.

				`keyboardScrollable`: a body that scrolls and holds no control is a Tab stop,
				so that the keyboard can scroll it. Chromium does that on its own, WebKit
				does not.
			-->
			<div
				class={twMerge("main relative overflow-auto flex-1", classMain)}
				{@attach keyboardScrollable}
			>
				{@render children()}
			</div>
			{#if footer}
				<div class={twMerge("footer", classFooter)}>
					{@render footer()}
				</div>
			{/if}
		</div>
	</div>
</ModalDialog>
