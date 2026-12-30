import { mount, unmount, untrack } from "svelte";
import { twMerge } from "../../utils/tw-merge.js";
import { addAnchorName, removeAnchorName } from "../../utils/anchor-name.js";
import { clampIntoViewport } from "../../utils/anchor-position.js";
import {
	followAnchor,
	isAnchoredBoxPlaced,
	isPlacedManually,
	placeManually,
} from "../../utils/manual-anchor-placement.js";
import { fixedContainingBlockRect } from "../../utils/containing-block.js";
import { resolveContainerOption } from "../../utils/overlay-container.js";
import { iconX } from "../../icons/index.js";
import { BodyScroll } from "../../utils/body-scroll-locker.js";
import type { THC } from "../../components/Thc/Thc.svelte";
import PopoverContent from "./PopoverContent.svelte";
//

// Registry of open popover hide functions for closeOthers feature
const openPopovers = new Set<() => void>();

// Reactive state tracking which popovers are open by ID
const popoverOpenStates: Record<string, boolean> = $state({});

// Registry of popovers by ID for programmatic control
const popoverRegistry = new Map<
	string,
	{
		show: () => void;
		hide: () => void;
		toggle: () => void;
	}
>();

// Track if an open was just requested (to prevent same-click outside close)
let openRequestedThisCycle = false;

/**
 * Open a popover by its registered ID.
 *
 * @param id - The popover ID to open
 *
 * @example
 * ```svelte
 * <script>
 * import { openPopover } from '@marianmeres/stuic';
 * </script>
 * <button onclick={() => openPopover('my-popover')}>Open</button>
 * ```
 */
export function openPopover(id: string) {
	const entry = popoverRegistry.get(id);
	if (entry) {
		openRequestedThisCycle = true;
		setTimeout(() => {
			openRequestedThisCycle = false;
		}, 0);
		// Close all other open popovers first
		openPopovers.forEach((hideFn) => {
			if (hideFn !== entry.hide) hideFn();
		});
		entry.show();
	}
}

/**
 * Close a popover by its registered ID.
 *
 * @param id - The popover ID to close
 */
export function closePopover(id: string) {
	popoverRegistry.get(id)?.hide();
}

/**
 * Toggle a popover by its registered ID.
 *
 * @param id - The popover ID to toggle
 */
export function togglePopover(id: string) {
	popoverRegistry.get(id)?.toggle();
}

/**
 * Check if a popover is currently open by its registered ID.
 *
 * @param id - The popover ID to check
 * @returns true if the popover is open, false otherwise
 */
export function isPopoverOpen(id: string): boolean {
	return popoverOpenStates[id] ?? false;
}

const SHOW_DELAY = 100;
const HIDE_DELAY = 200;
const TRANSITION = 200;

/**
 * Checks if the browser supports CSS Anchor Positioning for popovers.
 *
 * Tests for support of `anchor-name`, `position-area`, `position-try`,
 * and `position-try-fallbacks` CSS properties.
 *
 * @returns `true` if CSS Anchor Positioning is fully supported
 *
 * @example
 * ```ts
 * if (isPopoverSupported()) {
 *   // Use native anchor positioning
 * } else {
 *   // Fall back to centered modal
 * }
 * ```
 */
export function isPopoverSupported() {
	return (
		CSS.supports("anchor-name", "--anchor") &&
		CSS.supports("position-area", "top") &&
		CSS.supports("position-try", "top") &&
		CSS.supports("position-try-fallbacks", "top")
	);
}

const POSITION_MAP: Record<string, string> = {
	top: "top",
	"top-left": "top left",
	"top-right": "top right",
	"top-span-left": "top span-left",
	"top-span-right": "top span-right",
	bottom: "bottom",
	"bottom-left": "bottom left",
	"bottom-right": "bottom right",
	"bottom-span-left": "bottom span-left",
	"bottom-span-right": "bottom span-right",
	left: "left",
	right: "right",
};

/** What a hand-placed popover tries after its position: the same list, in the same
 *  order, as `position-try-fallbacks` in index.css. (Its `position-try-order:
 *  most-width` is not emulated: by hand, the list order decides.) */
const POPOVER_FALLBACKS = [
	"top-span-right",
	"top-span-left",
	"flip-block",
	"bottom-span-right",
	"bottom-span-left",
	"left",
	"right",
] as const;

const _classPopover = `
	bg-(--stuic-popover-bg) text-(--stuic-popover-text)
	shadow-lg rounded-md
	border border-(--stuic-popover-border)
	z-50
`;

const _classBackdrop = `
	fixed inset-0 bg-black/25
	z-40
`;

/**
 * Valid positions for popover placement relative to the anchor element.
 */
export type PopoverPosition =
	| "top"
	| "top-left"
	| "top-right"
	| "top-span-left"
	| "top-span-right"
	| "bottom"
	| "bottom-left"
	| "bottom-right"
	| "bottom-span-left"
	| "bottom-span-right"
	| "left"
	| "right";

/**
 * Trigger mode for the popover.
 * - "click": Opens/closes on click (default)
 * - "hover": Opens on hover/focus, closes on leave/blur
 * - "hover-or-click": Hover primary, click as fallback (for touch devices)
 */
export type PopoverTrigger = "click" | "hover" | "hover-or-click";

/**
 * Options for the popover action.
 */
export interface PopoverOptions {
	/** Whether the popover is enabled */
	enabled?: boolean;
	/** Content to display (THC format: string, {text}, {html}, {component, props}, {snippet}, or Snippet) */
	content?: THC | null;
	/** Preferred position relative to anchor */
	position?: PopoverPosition;
	/** Trigger mode: "click" (default), "hover", or "hover-or-click" (both, click as touch fallback) */
	trigger?: PopoverTrigger;
	/** Delay before showing (ms), mainly for hover mode */
	showDelay?: number;
	/** Delay before hiding (ms), mainly for hover mode */
	hideDelay?: number;
	/** Custom class for the popover container */
	class?: string;
	/** Offset/margin from the anchor element (CSS value, e.g., "0.5rem", "8px") */
	offset?: string;
	/** Close all other open popovers when this one opens */
	closeOthers?: boolean;
	/** Close on click outside (for click trigger) */
	closeOnClickOutside?: boolean;
	/** Close on Escape key */
	closeOnEscape?: boolean;
	/** Show backdrop in fallback mode */
	showBackdrop?: boolean;
	/** Force fallback mode (centered modal) even if CSS Anchor Positioning is supported */
	forceFallback?: boolean;
	/** Callback when popover opens (again when it finds no room next to its anchor, and
	 *  its content is rendered anew in the centered modal) */
	onShow?: () => void;
	/** Callback when popover has hidden: once it has faded out, or as it is shown again
	 *  before that. Once for each time it closes. */
	onHide?: () => void;
	/** Debug mode */
	debug?: boolean;
	/** Programmatically control open state (reactive) */
	open?: boolean;
	/** Unique ID for registry-based programmatic control (use with openPopover/closePopover/togglePopover) */
	id?: string;
	/**
	 * Where to append the popover (and its fallback backdrop/wrapper). Defaults
	 * to the current behavior: the closest open `<dialog>` ancestor, else
	 * `document.body`. Pass a bounded shell (framed app, embedded widget,
	 * dashboard pane) to keep the overlay inside it — required when that shell
	 * is a stacking context, since a body-level overlay can then only paint
	 * entirely above or entirely below it. A function returning `null` falls
	 * back to the default.
	 */
	container?: HTMLElement | (() => HTMLElement | null);
}

/**
 * Checks if content is simple (string/html) vs complex (component/snippet).
 */
function isSimpleContent(content: THC | null | undefined): boolean {
	if (!content) return true;
	if (typeof content === "string") return true;
	if (typeof content === "object") {
		if ("text" in content || "html" in content) return true;
	}
	return false;
}

/**
 * Extracts string content for simple THC types.
 */
function getStringContent(content: THC | null | undefined): string {
	if (!content) return "";
	if (typeof content === "string") return content;
	if (typeof content === "object") {
		if ("html" in content) return (content as { html: string }).html;
		if ("text" in content) return (content as { text: string }).text;
	}
	return "";
}

/**
 * Find the appropriate container for the popover element.
 * If the anchor is inside an open dialog (modal), append to the dialog
 * so the popover renders in the same top layer as the modal.
 */
function getPopoverContainer(anchorEl: HTMLElement): HTMLElement {
	const dialog = anchorEl.closest("dialog[open]");
	if (dialog) {
		return dialog as HTMLElement;
	}
	return document.body;
}

/**
 * A Svelte action that displays a popover anchored to an element using CSS Anchor Positioning.
 *
 * The popover appears on click or hover (configurable) and supports multiple positions
 * with automatic fallback. When CSS Anchor Positioning is not supported, falls back
 * to a centered modal overlay.
 *
 * @param anchorEl - The element to attach the popover to
 * @param fn - Function returning popover options (reactive)
 *
 * @example
 * ```svelte
 * <!-- Click trigger (default) -->
 * <button use:popover={() => ({ content: "Hello World" })}>
 *   Open Popover
 * </button>
 * ```
 *
 * @example
 * ```svelte
 * <!-- Hover trigger -->
 * <button use:popover={() => ({
 *   content: "Hover content",
 *   trigger: "hover",
 *   position: "top"
 * })}>
 *   Hover Me
 * </button>
 * ```
 *
 * @example
 * ```svelte
 * <!-- Hover with click fallback (for touch devices) -->
 * <button use:popover={() => ({
 *   content: "Works on hover and touch!",
 *   trigger: "hover-or-click",
 *   position: "top"
 * })}>
 *   Hover or Tap
 * </button>
 * ```
 *
 * @example
 * ```svelte
 * <!-- With component content -->
 * <button use:popover={() => ({
 *   content: { component: MyComponent, props: { foo: "bar" } }
 * })}>
 *   With Component
 * </button>
 * ```
 *
 * @remarks
 * - Falls back to centered modal when CSS Anchor Positioning is not supported
 * - Closes on click outside (for click trigger) and Escape key by default
 * - For hover trigger, popover persists when hovering over it
 * - Automatically cleans up DOM elements on unmount
 */
export function popover(anchorEl: HTMLElement, fn?: () => PopoverOptions) {
	const isSupported = isPopoverSupported();

	// State
	let popoverEl: HTMLDivElement | null = null;
	let backdropEl: HTMLDivElement | null = null;
	let wrapperEl: HTMLDivElement | null = null;
	let mountedComponent: ReturnType<typeof mount> | null = null;
	let showTimer: ReturnType<typeof setTimeout> | null = null;
	let hideTimer: ReturnType<typeof setTimeout> | null = null;
	let cleanupTimer: ReturnType<typeof setTimeout> | null = null; // set while fading out
	let isVisible = false;
	let do_debug = false;
	let prevOpen: boolean | undefined = undefined;
	let switchingToFallback = false; // set while the anchored popover is taken out for the modal
	let unfollow: (() => void) | null = null;

	// Unique identifiers
	const rnd = Math.random().toString(36).slice(2);
	const id = `popover-${rnd}`;
	const anchorName = `--anchor-popover-${rnd}`;

	// Current options (updated reactively)
	let currentOptions: PopoverOptions = {};

	// Initialize anchor element - anchor-name is always set
	// In forceFallback mode, the CSS is just ignored
	// Use addAnchorName to support multiple anchor names on same element (e.g., popover + tooltip)
	addAnchorName(anchorEl, anchorName);
	anchorEl.setAttribute("aria-haspopup", "dialog");
	anchorEl.setAttribute("aria-expanded", "false");
	anchorEl.setAttribute("aria-controls", id);

	// Debug helper
	const debug = (...args: unknown[]) => {
		if (do_debug) console.debug("[popover]", rnd, ...args);
	};

	// Timer helpers
	function clearTimers() {
		if (showTimer) clearTimeout(showTimer);
		if (hideTimer) clearTimeout(hideTimer);
		showTimer = null;
		hideTimer = null;
	}

	function cancelHide() {
		if (hideTimer) clearTimeout(hideTimer);
		hideTimer = null;
	}

	// Event handlers
	function onEscape(e: KeyboardEvent) {
		if (e.key === "Escape") {
			e.preventDefault();
			e.stopPropagation();
			e.stopImmediatePropagation();
			hide();
		}
	}

	function onClickOutside(e: MouseEvent) {
		if (
			popoverEl &&
			!popoverEl.contains(e.target as Node) &&
			!anchorEl.contains(e.target as Node)
		) {
			// Skip if an open was just requested via registry (same click event)
			if (openRequestedThisCycle) {
				return;
			}
			hide();
		}
	}

	function onClickTrigger(e: MouseEvent) {
		e.stopPropagation();
		// Close all other open popovers (since stopPropagation prevents onClickOutside from firing)
		openPopovers.forEach((hideFn) => {
			if (hideFn !== hide) hideFn();
		});
		if (isVisible) hide();
		else show();
	}

	function stopFollowing() {
		unfollow?.();
		unfollow = null;
	}

	/**
	 * Check where the engine put the anchored popover. When it is away from its
	 * anchor or out of the containing block although it fits next to the anchor, it
	 * is placed by hand instead (see utils/manual-anchor-placement: WebKit does that
	 * to every popover on a layered anchor, e.g. in a sticky header, once a modal has
	 * locked the page). A popover that fits nowhere next to its anchor is left to the
	 * clamp and the centered-modal switch below.
	 */
	function placeAnchored() {
		if (!popoverEl || isPlacedManually(popoverEl)) return;
		if (isAnchoredBoxPlaced(popoverEl, anchorEl)) return;
		const placed = placeManually(popoverEl, anchorEl, {
			position: currentOptions.position || "bottom",
			fallbacks: POPOVER_FALLBACKS,
		});
		if (placed) {
			debug("misplaced by the engine, placed by hand", placed);
			unfollow = followAnchor(popoverEl, follow);
		}
	}

	/** Keep a hand-placed popover next to its anchor (scroll, resize, new position). */
	function follow() {
		if (!popoverEl || !isVisible) return;
		placeManually(popoverEl, anchorEl, {
			position: currentOptions.position || "bottom",
			fallbacks: POPOVER_FALLBACKS,
			force: true,
		});
		clampIntoViewport(popoverEl);
	}

	// Render content into popover element
	function renderContent() {
		if (!popoverEl || !currentOptions.content) return;

		debug("renderContent()", currentOptions.content);

		// Cleanup previous mounted component
		if (mountedComponent) {
			unmount(mountedComponent);
			mountedComponent = null;
		}

		popoverEl.innerHTML = "";

		const content = currentOptions.content;

		if (isSimpleContent(content)) {
			// Simple string/html content
			popoverEl.innerHTML = getStringContent(content);
		} else {
			// Complex content (component/snippet) - use mount()
			mountedComponent = mount(PopoverContent, {
				target: popoverEl,
				props: { thc: content as THC },
			});
		}
	}

	/**
	 * Take everything out of the page, at once. The references go first: taking out an
	 * element that has the focus fires `focusout` right here, and its listener may well
	 * open or close this popover.
	 */
	function removeElements() {
		const component = mountedComponent;
		const elements = [popoverEl, backdropEl, wrapperEl];
		mountedComponent = null;
		popoverEl = null;
		backdropEl = null;
		wrapperEl = null;

		if (component) unmount(component);
		elements.forEach((el) => el?.remove());
	}

	/** The last step of `hide()`, due once faded out, or earlier when shown again before that. */
	function finishHide() {
		if (!cleanupTimer) return;
		clearTimeout(cleanupTimer);
		cleanupTimer = null;

		removeElements();
		// untracked: `show()` can run in the options effect, which must not depend on
		// what the callback reads
		untrack(() => currentOptions.onHide?.());
	}

	// Show popover
	function show() {
		debug("show()", { enabled: currentOptions.enabled, content: currentOptions.content });
		clearTimers();

		if (!currentOptions.enabled || !currentOptions.content) return;
		// Before the check below, as `onHide` may have opened it already
		finishHide();
		if (isVisible) return;

		// Close other popovers if requested
		if (currentOptions.closeOthers) {
			openPopovers.forEach((hideFn) => {
				if (hideFn !== hide) hideFn();
			});
		}

		// Register this popover
		openPopovers.add(hide);

		isVisible = true;
		if (currentOptions.id) {
			popoverOpenStates[currentOptions.id] = true;
		}
		anchorEl.setAttribute("aria-expanded", "true");

		const offsetValue = currentOptions.offset || "0.25rem";
		const useAnchorPositioning = isSupported && !currentOptions.forceFallback;

		// Get appropriate container (explicit option, else dialog if inside one,
		// otherwise body). This ensures popover renders in the same stacking
		// context as modal dialogs / the consumer's bounded shell.
		const container =
			resolveContainerOption(currentOptions.container) ?? getPopoverContainer(anchorEl);

		if (useAnchorPositioning) {
			// CSS Anchor Positioning mode
			popoverEl = document.createElement("div");
			popoverEl.setAttribute("id", id);
			popoverEl.setAttribute("role", "dialog");
			// NOTE: keep `vw`/`vh` here — this is the ANCHORED branch, where the
			// element's containing block is the `position-area` region (a slice of
			// the CB, often much smaller than it), so `%` would shrink the popover.
			// Overflow is handled by @position-try + the CB-aware runtime check.
			popoverEl.style.cssText = `
				position: fixed;
				position-anchor: ${anchorName};
				position-area: ${POSITION_MAP[currentOptions.position || "bottom"] || "bottom"};
				max-width: calc(100vw - 1rem);
				max-height: calc(100vh - 1rem);
				transition-duration: ${TRANSITION}ms;
				margin: ${offsetValue};
			`;
			popoverEl.classList.add(
				...twMerge("stuic-popover", _classPopover, currentOptions.class).split(/\s/)
			);
			container.appendChild(popoverEl);
		} else {
			// Fallback centered modal mode
			if (currentOptions.showBackdrop !== false) {
				backdropEl = document.createElement("div");
				backdropEl.classList.add(
					...twMerge("stuic-popover-backdrop", _classBackdrop).split(/\s/)
				);
				backdropEl.style.cssText = `transition-duration: ${TRANSITION}ms;`;
				container.appendChild(backdropEl);

				// Backdrop click closes popover
				if (currentOptions.closeOnClickOutside !== false) {
					backdropEl.addEventListener("click", hide);
				}
			}

			// Create wrapper for centering
			wrapperEl = document.createElement("div");
			wrapperEl.classList.add("stuic-popover-wrapper");
			wrapperEl.style.cssText = `
				position: fixed;
				inset: 0;
				display: flex;
				align-items: center;
				justify-content: center;
				z-index: 50;
				pointer-events: none;
			`;

			// Create popover element
			popoverEl = document.createElement("div");
			popoverEl.setAttribute("id", id);
			popoverEl.setAttribute("role", "dialog");
			// `90%` (not `90vw/90vh`): resolves against the inset-0 wrapper, which
			// spans the containing block — identical to viewport units when the CB
			// is the viewport, correct inside a contained/transformed shell.
			popoverEl.style.cssText = `
				position: relative;
				max-width: 90%;
				max-height: 90%;
				overflow: auto;
				transition-duration: ${TRANSITION}ms;
				pointer-events: auto;
			`;
			popoverEl.classList.add(
				...twMerge("stuic-popover-fallback", _classPopover, currentOptions.class).split(
					/\s/
				)
			);

			wrapperEl.appendChild(popoverEl);
			container.appendChild(wrapperEl);

			// Lock body scroll in fallback (modal) mode
			BodyScroll.lock();

			// Click on wrapper (outside popover) closes
			if (currentOptions.closeOnClickOutside !== false) {
				wrapperEl.addEventListener("click", (e) => {
					if (e.target === wrapperEl) hide();
				});
			}
		}

		// Render content
		renderContent();

		// Add close button for fallback mode (after content so it's not cleared)
		if (!useAnchorPositioning && popoverEl) {
			const closeBtn = document.createElement("button");
			closeBtn.setAttribute("type", "button");
			closeBtn.setAttribute("aria-label", "Close");
			closeBtn.classList.add("stuic-close-button");
			closeBtn.style.cssText = `position: absolute; top: 4px; right: 4px;`;
			closeBtn.innerHTML = iconX();
			closeBtn.addEventListener("click", hide);
			popoverEl.appendChild(closeBtn);
		}

		// Transition in
		popoverEl.classList.add("pop-block");
		// laid out now: check the engine's placement before anything is painted
		if (useAnchorPositioning) placeAnchored();
		// By the time a frame comes, this popover may be closed, or another one shown
		const shownEl = popoverEl;
		const isStillShown = () => isVisible && popoverEl === shownEl;
		requestAnimationFrame(() => {
			if (isStillShown()) {
				popoverEl?.classList.add("pop-visible");
				backdropEl?.classList.add("pop-visible");
			}

			// Check for viewport overflow and switch to fallback if needed
			if (useAnchorPositioning && isStillShown()) {
				// Use another RAF to let browser finalize positioning
				requestAnimationFrame(() => {
					if (!popoverEl || !isStillShown()) return;

					// A second look at the engine's placement (content can still
					// have changed size since the first one).
					placeAnchored();

					// Clamp into the viewport first. The discrete @position-try
					// fallbacks can leave a residual overflow (and don't cover
					// sub-pixel/vertical cases); clamping keeps small edge-anchored
					// popovers anchored instead of switching them to a modal.
					clampIntoViewport(popoverEl);

					// Compare against the containing block (the viewport, unless an
					// ancestor with `transform`/`contain` establishes one).
					const rect = popoverEl.getBoundingClientRect();
					const cb = fixedContainingBlockRect(popoverEl);

					// If it STILL overflows horizontally after clamping, the content
					// is too wide to fit anchored — fall back to the centered modal.
					if (rect.left < cb.left || rect.right > cb.right) {
						debug("overflow detected, switching to fallback mode");

						// Quick cleanup (skip transition). The popover counts as open all
						// the while, and `hide()` does nothing: the content loses its focus
						// here, which is no reason to close.
						stopFollowing();
						switchingToFallback = true;
						removeElements();
						switchingToFallback = false;
						isVisible = false;

						// Re-show in fallback mode
						const originalForceFallback = currentOptions.forceFallback;
						currentOptions.forceFallback = true;
						show();
						currentOptions.forceFallback = originalForceFallback;
					}
				});
			}

			currentOptions.onShow?.();
		});

		// Add event listeners
		if (currentOptions.closeOnEscape !== false) {
			document.addEventListener("keydown", onEscape);
		}

		// For hover mode, allow hovering over the popover itself
		if (currentOptions.trigger === "hover" && popoverEl) {
			popoverEl.addEventListener("mouseenter", cancelHide);
			popoverEl.addEventListener("mouseleave", scheduleHide);
		}

		// For click or hover mode with closeOnClickOutside
		if (currentOptions.closeOnClickOutside !== false && useAnchorPositioning) {
			// Delay adding click listener to avoid immediate close
			setTimeout(() => {
				document.addEventListener("click", onClickOutside);
			}, 0);
		}
	}

	// Hide popover
	function hide() {
		debug("hide()");
		clearTimers();

		if (!isVisible || switchingToFallback) return;
		isVisible = false;
		if (currentOptions.id) {
			popoverOpenStates[currentOptions.id] = false;
		}

		// Unregister from open popovers
		openPopovers.delete(hide);

		anchorEl.setAttribute("aria-expanded", "false");

		// Remove event listeners
		document.removeEventListener("keydown", onEscape);
		document.removeEventListener("click", onClickOutside);
		stopFollowing();

		// Unlock body scroll if we were in fallback mode (wrapperEl only exists in fallback)
		if (wrapperEl) {
			BodyScroll.unlock();
		}

		// Transition out
		popoverEl?.classList.remove("pop-visible");
		backdropEl?.classList.remove("pop-visible");

		cleanupTimer = setTimeout(finishHide, TRANSITION);
	}

	function scheduleShow() {
		debug("scheduleShow()");
		clearTimers();
		const delay = currentOptions.showDelay ?? SHOW_DELAY;
		showTimer = setTimeout(show, delay);
	}

	function scheduleHide() {
		debug("scheduleHide()");
		clearTimers();
		const delay = currentOptions.hideDelay ?? HIDE_DELAY;
		hideTimer = setTimeout(hide, delay);
	}

	// Reactive params effect
	$effect(() => {
		const opts = fn?.() || {};

		currentOptions = {
			enabled: opts.enabled ?? true,
			content: opts.content,
			position: opts.position || "bottom",
			trigger: opts.trigger || "click",
			showDelay: opts.showDelay ?? SHOW_DELAY,
			hideDelay: opts.hideDelay ?? HIDE_DELAY,
			class: opts.class,
			offset: opts.offset,
			closeOthers: opts.closeOthers ?? false,
			closeOnClickOutside: opts.closeOnClickOutside ?? true,
			closeOnEscape: opts.closeOnEscape ?? true,
			showBackdrop: opts.showBackdrop ?? true,
			forceFallback: opts.forceFallback ?? false,
			onShow: opts.onShow,
			onHide: opts.onHide,
			debug: opts.debug,
			id: opts.id,
			container: opts.container,
		};

		do_debug = !!opts.debug;

		// Register in global registry if id provided
		if (opts.id) {
			popoverRegistry.set(opts.id, {
				show,
				hide,
				toggle: () => {
					if (isVisible) hide();
					else show();
				},
			});
		}

		// Update popover if visible
		if (isVisible && popoverEl) {
			// Update position (only in anchor positioning mode)
			if (isSupported && !currentOptions.forceFallback) {
				popoverEl.style.setProperty(
					"position-area",
					POSITION_MAP[currentOptions.position || "bottom"] || "bottom"
				);
				// a hand-placed popover is not anchored: place it again
				if (isPlacedManually(popoverEl)) follow();
			}
			// Re-render content
			renderContent();
		}

		// Note: trigger mode change while visible is not fully handled
		// User should close and reopen for trigger mode change to take effect

		// Handle programmatic open/close
		const openValue = opts.open;
		if (openValue !== undefined && openValue !== prevOpen) {
			if (openValue && !isVisible) {
				show();
			} else if (!openValue && isVisible) {
				hide();
			}
		}
		prevOpen = openValue;
	});

	// Event listeners effect
	$effect(() => {
		const trigger = currentOptions.trigger || "click";

		if (trigger === "click") {
			anchorEl.addEventListener("click", onClickTrigger);
		} else if (trigger === "hover") {
			anchorEl.addEventListener("mouseenter", scheduleShow);
			anchorEl.addEventListener("mouseleave", scheduleHide);
			anchorEl.addEventListener("focus", scheduleShow);
			anchorEl.addEventListener("blur", scheduleHide);
		} else if (trigger === "hover-or-click") {
			// Both: hover primary, click fallback for touch
			anchorEl.addEventListener("mouseenter", scheduleShow);
			anchorEl.addEventListener("mouseleave", scheduleHide);
			anchorEl.addEventListener("focus", scheduleShow);
			anchorEl.addEventListener("blur", scheduleHide);
			anchorEl.addEventListener("click", onClickTrigger);
		}

		return () => {
			anchorEl.removeEventListener("click", onClickTrigger);
			anchorEl.removeEventListener("mouseenter", scheduleShow);
			anchorEl.removeEventListener("mouseleave", scheduleHide);
			anchorEl.removeEventListener("focus", scheduleShow);
			anchorEl.removeEventListener("blur", scheduleHide);

			// Remove anchor name (preserves other anchor names on element)
			removeAnchorName(anchorEl, anchorName);

			// Cleanup popover on unmount
			// Unlock body scroll if we are in fallback mode (while fading out, `hide()` already did)
			if (isVisible && wrapperEl) {
				BodyScroll.unlock();
			}
			isVisible = false;
			stopFollowing();
			clearTimers();

			// Unregister from open popovers
			openPopovers.delete(hide);

			// Unregister from popover registry
			if (currentOptions.id) {
				popoverRegistry.delete(currentOptions.id);
				delete popoverOpenStates[currentOptions.id];
			}

			document.removeEventListener("keydown", onEscape);
			document.removeEventListener("click", onClickOutside);

			// Unregistered by now, so nothing this sets off can open it again. A pending
			// `finishHide` is left to run, for its `onHide`.
			removeElements();
		};
	});
}
