<script lang="ts" module>
	import type { Snippet } from "svelte";

	export interface Props {
		classDialog?: string;
		class?: string;
		children: Snippet;
		noClickOutsideClose?: boolean;
		noEscapeClose?: boolean;
		/** Optional UI hint */
		type?: string;
		/** Pre-close hook for escape. Return false to prevent close. */
		preEscapeClose?: () => any;
		/** Pre-close hook. Return false to prevent close. */
		preClose?: () => any;
		/** ID reference for aria-labelledby */
		ariaLabelledby?: string;
		/** ID reference for aria-describedby */
		ariaDescribedby?: string;
		/** Disable body scroll lock when dialog is open */
		noScrollLock?: boolean;
		/**
		 * Do not focus a control when the dialog opens: the content box gets the focus
		 * instead, and Tab then goes to the first control.
		 */
		noAutoFocus?: boolean;
	}
</script>

<script lang="ts">
	import { onClickOutside } from "../../utils/on-click-outside.svelte.js";
	import { onDestroy, tick } from "svelte";
	import { focusTrap } from "../../actions/focus-trap.js";
	import { stopPropagation } from "../../utils/event-modifiers.js";
	import { twMerge } from "../../utils/tw-merge.js";
	import { createClog } from "@marianmeres/clog";
	import { BodyScroll } from "../../utils/body-scroll-locker.js";
	import { activeElementOf, currentOpener, focusFirst } from "../../utils/focusable.js";
	import { keyboardScrollable } from "../../utils/keyboard-scrollable.js";

	const clog = createClog("ModalDialog").debug;

	let {
		class: classProp,
		classDialog,
		children,
		noClickOutsideClose,
		type,
		noEscapeClose,
		preEscapeClose,
		preClose,
		ariaLabelledby,
		ariaDescribedby,
		noScrollLock,
		noAutoFocus,
	}: Props = $props();

	// important to start as undefined (because of scroll save/restore)
	let visible: boolean | undefined = $state(undefined);

	let dialog = $state<HTMLDialogElement>()!;
	let box = $state<HTMLDivElement>()!;
	let _opener: undefined | null | HTMLElement = $state();
	let _isClosing = false;
	let _isEscaping = false;

	export function open(openerOrEvent?: null | HTMLElement | MouseEvent) {
		if (visible) return; // Already open
		visible = true;
		setOpener(
			openerOrEvent instanceof MouseEvent
				? (openerOrEvent.currentTarget as HTMLElement)
				: (openerOrEvent ?? currentOpener())
		);
		// The dialog must be rendered in the DOM before it can be opened, and `tick()` waits
		// for exactly that. Not for a frame: the dialog's `flex` class displays it whether
		// it is open or not, so for that frame it would be on screen and take input without
		// being modal. (With Svelte's experimental `async` option `tick()` itself waits for
		// up to a frame.)
		tick().then(() => {
			// closed again in the meantime, or opened by an earlier call
			if (!visible || !dialog || dialog.open) return;
			try {
				dialog.showModal();
				focusOnOpen();
			} catch (e) {
				console.error("ModalDialog: Failed to open dialog:", e);
				visible = false;
			}
		});
	}

	/**
	 * Runs right after `showModal()`, which has focused the element of the browser's own
	 * choice: the one with `autofocus`, else the first one it counts as focusable. That
	 * choice stands, with two exceptions.
	 */
	function focusOnOpen() {
		// The box (it has tabindex="-1"), not a control, and not the dialog either:
		// Tab then goes directly to the first control.
		if (noAutoFocus) return box?.focus();

		// Chromium counts a scroll container whose content overflows as focusable, so it
		// picks the container (the body of `Modal`, or the box here) over the first control
		// inside it, and the person has to press Tab before they can type. Such a container
		// is told apart by what it lacks: it is no control (`tabIndex` is -1) and the markup
		// does not ask for the focus (no `tabindex`, no `autofocus`). One with no control in
		// it keeps the focus: that is what lets the keyboard scroll it.
		const picked = activeElementOf(dialog);
		if (
			picked instanceof HTMLElement &&
			picked !== dialog &&
			dialog.contains(picked) &&
			picked.tabIndex < 0 &&
			!picked.hasAttribute("tabindex") &&
			!picked.hasAttribute("autofocus")
		) {
			focusFirst(picked);
		}
	}

	export function close() {
		if (_isClosing || !visible) return;
		_isClosing = true;
		(async () => {
			try {
				const allowed = await preClose?.();
				// explicit false prevents close
				if (allowed !== false) {
					dialog?.close();
					visible = false;
					_opener?.focus();
					_opener = null;
				}
			} finally {
				_isClosing = false;
			}
		})();
	}

	export function setOpener(opener?: null | HTMLElement) {
		_opener = opener;
	}

	export function visibility() {
		return {
			get visible() {
				return visible;
			},
		};
	}

	// Click outside handler — only active when visible (prevents stale refs on destroy)
	const _clickOutside = onClickOutside(
		() => box,
		() => !noClickOutsideClose && close(),
		{ immediate: false }
	);

	$effect(() => {
		if (visible && box) _clickOutside.start();
		else _clickOutside.stop();
	});

	$effect(() => {
		// noop if we're undefined ($effect runs immediately as onMount)
		if (visible === undefined || noScrollLock) return;
		visible ? BodyScroll.lock() : BodyScroll.unlock();
	});

	// we need onDestroy as well
	// Note, that this will also reset if nested... (which is not desired, but ignoring)
	onDestroy(BodyScroll.unlock);

	function _onEscapeKeydown(e: KeyboardEvent) {
		if (e.key === "Escape" && visible) {
			// do not allow built-in close on escape
			e.preventDefault();
			// do not bubble
			e.stopPropagation();
			// do not allow additional onkeydown listeners on this dialog
			e.stopImmediatePropagation();
			_escape();
		}
	}

	async function _escape() {
		// `noEscapeClose` short-circuits (unchanged). `_isEscaping` is a
		// re-entrancy latch: with an async `preEscapeClose` veto, a rapid
		// second Escape would otherwise invoke the hook again and stack a
		// duplicate confirm. It resets in `finally`, so a vetoed close can be
		// retried on a subsequent Escape.
		if (noEscapeClose || _isEscaping) return;
		_isEscaping = true;
		try {
			// explicit false prevents close
			const allowed = await preEscapeClose?.();
			if (allowed !== false) {
				// `preClose` will be handled next
				close();
			}
		} finally {
			_isEscaping = false;
		}
	}

	// The keydown above comes only while the focus is in the dialog. Without it (the focused
	// control was removed or disabled), and for the Back gesture of Android, the browser
	// closes the dialog itself. `visible` would not know, and the dialog would stay on
	// screen, no longer modal: its `flex` class displays it whether it is open or not. So
	// that close is refused, and asked for in the usual way.
	function _onNativeCancel(e: Event) {
		// `cancel` of a file input in the dialog bubbles up to here
		if (e.target !== dialog || !visible) return;
		// Chromium lets a page refuse only once between two user actions. After that the
		// dialog closes in any case, and `_onNativeClose` goes on.
		if (!e.cancelable) return;
		e.preventDefault();
		_escape();
	}

	// Closed by the browser, or by a `<form method="dialog">`. After `close()` there is
	// nothing to do: `visible` is false by then, or the dialog is open again.
	function _onNativeClose(e: Event) {
		if (e.target !== dialog || !visible || dialog.open) return;
		// Open again first: the hooks may refuse, or take their time.
		dialog.showModal();
		focusOnOpen();
		_escape();
	}

	// $inspect("Modal dialog mounted, is visible:", visible).with(clog);
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
{#if visible}
	<dialog
		bind:this={dialog}
		use:focusTrap={{ autoFocusFirst: false }}
		data-type={type}
		aria-labelledby={ariaLabelledby}
		aria-describedby={ariaDescribedby}
		class={twMerge(
			"stuic-modal-dialog",
			"fixed m-auto size-auto",
			// Browser default max-width/height is calc((100% - 6px) - 2em).
			// Overridden on small screens in index.css.
			"p-0 inset-0",
			"flex justify-center items-center",
			"focus:outline-none focus-visible:outline-none",
			"bg-transparent",
			classDialog
		)}
		onclick={(e) => {
			// Close when clicking directly on the dialog (backdrop area), not its children
			if (e.target === dialog && !noClickOutsideClose) {
				close();
			}
		}}
		onkeydown={_onEscapeKeydown}
		oncancel={_onNativeCancel}
		onclose={_onNativeClose}
	>
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<!-- 
			The `onpointerdown={stopPropagation()}` is for cases where we have
			multiple dialogs on top of each other (which is questionable by itself) and we
			do not want close the below ones just by interacting (clicking) on the top one 
			(the `onClickOutside` uses `onpointerdown` with potential `onclick`)

			`keyboardScrollable`: a box that scrolls and holds no control (a long text) is a
			Tab stop, so that the keyboard can scroll it. Chromium does that on its own,
			WebKit does not. It is the only stop in the dialog then, so it has no focus ring.
		-->
		<div
			bind:this={box}
			{@attach keyboardScrollable}
			tabindex={noAutoFocus ? -1 : undefined}
			onpointerdown={stopPropagation()}
			onclick={stopPropagation()}
			data-type={type}
			class={twMerge(
				"box relative size-full overflow-auto",
				"focus:outline-none focus-visible:outline-none",
				classProp
			)}
		>
			{@render children?.()}
		</div>
	</dialog>
{/if}
