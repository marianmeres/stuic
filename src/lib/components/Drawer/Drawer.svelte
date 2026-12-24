<script lang="ts" module>
	import type { Snippet } from "svelte";
	import type { FocusTrapOptions } from "../../actions/focus-trap.js";

	export interface Props {
		visible?: boolean;
		position?: "left" | "top" | "right" | "bottom";
		children: Snippet;
		class?: string;
		classBackdrop?: string;
		labelledby?: string;
		describedby?: string;
		transitionDuration?: number;
		elBackdrop?: HTMLDivElement;
		el?: HTMLDivElement;
		focusTrap?: boolean | FocusTrapOptions;
		/** Used in `fly` config. Should match tw classes for optimal animation. May include css units. */
		animOffset?: string | number;
		/**
		 * Fired on Escape while open. **Notify-only** — Drawer does not close itself
		 * (it forwards to Backdrop); the caller owns close via `bind:visible` or
		 * `close()`. The return value is ignored (no Escape veto, unlike `Modal`).
		 */
		onEscape?: () => void;
		onOutside?: () => void;
		noBackdropScrollLock?: boolean;
	}
</script>

<script lang="ts">
	import { fly } from "svelte/transition";
	import { prefersReducedMotion } from "../../utils/prefers-reduced-motion.svelte.js";
	import { keyboardScrollable } from "../../utils/keyboard-scrollable.js";
	import { twMerge } from "../../utils/tw-merge.js";
	import Backdrop from "../Backdrop/Backdrop.svelte";

	const prefersReduced = prefersReducedMotion();
	const DEFAULT_POS = "left";

	let {
		visible = $bindable(false),
		position = DEFAULT_POS,
		children,
		class: classProp,
		classBackdrop,
		labelledby,
		describedby,
		transitionDuration = 200,
		// transitionEnabled = true,
		elBackdrop = $bindable(),
		el = $bindable(),
		focusTrap,
		animOffset = "75vw",
		onEscape,
		onOutside,
		noBackdropScrollLock,
		// onOutsideEnabled = true,
	}: Props = $props();

	$effect(() => {
		if (prefersReduced.current) transitionDuration = 0;
	});

	// opinionated: make backdrop fade-in a little faster (but never longer than 200)... looks better
	let fadeInDuration = $derived(Math.min(transitionDuration * 0.7, 200));

	// prettier-ignore
	const _classPresetsBackdrop = {
		left:   `justify-start`,
		right:  `justify-end`,
		top:    `items-start`,
		bottom: `items-end`,
	};

	// prettier-ignore
	const _classPresets = {
		left:   `w-full sm:w-[75vw] h-full`,
		right:  `w-full sm:w-[75vw] h-full`,
        // top/bottom are full by default
		top:    `w-full             h-full`, //  sm:h-[75vh]
		bottom: `w-full             h-full`, //  sm:h-[75vh]
	};

	// prettier-ignore
	let _animPresets = $derived({
        left:   { x: `-${animOffset}`, y: 0 },
		right:  { x: animOffset,       y: 0 },
		top:    { x: 0,                y: `-${animOffset}`},
		bottom: { x: 0,                y: animOffset },
    });

	// onClickOutside(
	// 	() => el,
	// 	() => {
	// 		// noop if not enabled
	// 		if (!onOutsideEnabled) return;
	// 		// explicit false means ignoring outside click
	// 		if (typeof onOutside === "function") onOutside();
	// 		else if (onOutside !== false) visible = false;
	// 	}
	// );

	let _classBackdrop = $derived(
		_classPresetsBackdrop[position] ?? _classPresetsBackdrop[DEFAULT_POS]
	);

	let _class = $derived(_classPresets[position] ?? _classPresets[DEFAULT_POS]);

	let flyOptions = $derived({
		duration: transitionDuration,
		...(_animPresets[position] ?? _animPresets[DEFAULT_POS]),
	});

	let backdrop: Backdrop = $state()!;

	export function close() {
		backdrop.close();
	}

	export function open(openerOrEvent?: null | HTMLElement | MouseEvent) {
		// setOpener(openerOrEvent ?? (document.activeElement as any));
		backdrop.open(openerOrEvent);
	}

	export function setOpener(opener?: null | HTMLElement) {
		backdrop.setOpener(opener);
	}
</script>

<!--
	Using `onmousedown` not `onclick` intentionally. Otherwise drag inside + release outside
 	(eg selecting text and accidentally release outside) would trigger close.
-->

<Backdrop
	bind:this={backdrop}
	bind:el={elBackdrop}
	bind:visible
	class={twMerge(_classBackdrop, classBackdrop)}
	{focusTrap}
	{fadeInDuration}
	fadeOutDuration={transitionDuration}
	{onEscape}
	onmousedown={() => onOutside?.()}
	noScrollLock={noBackdropScrollLock}
>
	<!--
		`keyboardScrollable`: a panel that scrolls and holds no control (a long text) is a
		Tab stop, so the focus trap moves the focus into it and the keyboard can scroll it.
	-->
	<!-- svelte-ignore a11y_interactive_supports_focus -->
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<div
		bind:this={el}
		aria-modal="true"
		role="dialog"
		aria-labelledby={labelledby}
		aria-describedby={describedby}
		class={twMerge("overflow-y-auto", _class, classProp)}
		{@attach keyboardScrollable}
		transition:fly={flyOptions}
		onmousedown={(e) => {
			if (onOutside) {
				e.stopImmediatePropagation();
				e.stopPropagation();
			}
		}}
	>
		{@render children()}
	</div>
</Backdrop>
