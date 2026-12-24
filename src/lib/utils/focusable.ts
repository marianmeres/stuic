// What the library counts as a control the keyboard can reach. Shared by the `focusTrap`
// action and by `ModalDialog`, so that both mean the same element by "the first one".
//
// This module is internal: it is not re-exported from `utils/index.ts`.

const FOCUSABLE_SELECTOR = [
	"[contentEditable=true]",
	//
	"button:not([disabled])",
	"input:not([disabled])",
	"select:not([disabled])",
	"textarea:not([disabled])",
	//
	"a[href]",
	"area[href]",
	// a <details> takes no focus itself: its first <summary> does
	"details > summary:first-of-type",
	"iframe",
	// see more below on tabindexes
	'[tabindex]:not([tabindex^="-"])',
].join(",");

/**
 * Whether `el`, a control by its markup, can take the focus as things stand. A `true`
 * is a guess: only the browser knows (see {@link focusFirstOf}).
 */
function canTakeFocus(el: HTMLElement): boolean {
	// What the selector cannot say in one :not(). A bare `disabled` counts on any
	// element, a link too.
	if (el.getAttribute("disabled") === "") return false;
	if ((el.getAttribute("tabindex") || "").startsWith("-")) return false;
	// disabled by its <fieldset>
	if (el.matches(":disabled")) return false;
	if (el instanceof HTMLInputElement && el.type === "hidden") return false;
	if (el.closest("[inert]")) return false;
	// an <area> has no box of its own to look at
	if (el instanceof HTMLAreaElement) return true;
	// Not rendered (`display: none`, `hidden`, inside a closed <details>), or
	// `visibility: hidden`. The option goes by two names: the first one, and the one
	// that replaced it.
	if (typeof el.checkVisibility === "function") {
		return el.checkVisibility({ checkVisibilityCSS: true, visibilityProperty: true });
	}
	return el.getClientRects().length > 0;
}

/** A positive `tabindex`, which the Tab key visits first, in rising order. */
function tabOrderKey(el: HTMLElement): number {
	const tabindex = parseInt(el.getAttribute("tabindex") || "0");
	return tabindex > 0 ? tabindex : Infinity;
}

/**
 * Sorts into the order the Tab key visits elements in: positive tabindexes first, in
 * rising order, then the rest in document order.
 * https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/tabindex
 */
export function inTabOrder(elements: HTMLElement[]): HTMLElement[] {
	return [...elements].sort((a, b) => {
		if (a === b) return 0;
		const ka = tabOrderKey(a);
		const kb = tabOrderKey(b);
		if (ka !== kb) return ka - kb;
		return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
	});
}

/**
 * The controls under `node` that can take the focus as things stand, in the order the
 * Tab key visits them (see {@link inTabOrder}).
 *
 * Nothing is remembered between calls: whether a control is disabled, hidden or inert
 * changes without the list of children changing.
 */
export function getFocusable(node: HTMLElement): HTMLElement[] {
	return inTabOrder(
		([...node.querySelectorAll(FOCUSABLE_SELECTOR)] as HTMLElement[]).filter(canTakeFocus)
	);
}

/** Whether `node` holds a control that can take the focus as things stand. */
export function hasFocusable(node: HTMLElement): boolean {
	for (const el of node.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)) {
		if (canTakeFocus(el)) return true;
	}
	return false;
}

const scrolls = (overflow: string) => overflow === "auto" || overflow === "scroll";

/** Whether `el` is a scroll container whose content overflows: there is something to scroll. */
export function isScrollContainer(el: HTMLElement): boolean {
	// the cheap test first: most elements end here
	const y = el.scrollHeight > el.clientHeight;
	const x = el.scrollWidth > el.clientWidth;
	if (!x && !y) return false;
	const { overflowX, overflowY } = getComputedStyle(el);
	return (y && scrolls(overflowY)) || (x && scrolls(overflowX));
}

/**
 * The scroll containers under `node` whose content overflows, in document order. One
 * with a `tabindex` is left out: that is the author's word on it (from 0 up it is a
 * control, below 0 it is no Tab stop).
 *
 * Chromium lets such a container take the focus, and makes it a Tab stop when it holds
 * no control, so that the keyboard can scroll it. WebKit does neither. Whether one of
 * them takes the focus is therefore for the browser to say: see {@link focusFirstOf}.
 */
export function getScrollers(node: HTMLElement): HTMLElement[] {
	const out: HTMLElement[] = [];
	for (const el of node.querySelectorAll<HTMLElement>("*")) {
		if (!el.hasAttribute("tabindex") && isScrollContainer(el)) out.push(el);
	}
	return out;
}

/**
 * The element that has the focus in the tree `node` is in. That tree is the document, or
 * a shadow tree: from inside one, `document.activeElement` is its host.
 */
export function activeElementOf(node: Node): Element | null {
	const root = node.getRootNode();
	return root instanceof Document || root instanceof ShadowRoot
		? root.activeElement
		: null;
}

/**
 * What an overlay gives the focus back to when it is not told: the element that has the
 * focus as the overlay opens.
 *
 * Safari does not focus a button on a click, so there nothing has the focus then. The
 * event being handled still says what was pressed: `window.event` is that event for as
 * long as its handlers and their microtasks run, and that is when a state change made
 * in a handler reaches the overlay.
 *
 * It is a fallback, and gives `null` where the event cannot be told: outside of any
 * event (a timer, a route change), for listeners inside a shadow tree, and after a
 * click that a script dispatched (`el.click()`), whose microtasks run when the script
 * is done and the event is over.
 */
export function currentOpener(): HTMLElement | null {
	const active = document.activeElement;
	if (active instanceof HTMLElement && active !== document.body) return active;
	const target = window.event?.target;
	return target instanceof Element
		? target.closest<HTMLElement>(`${FOCUSABLE_SELECTOR},[tabindex]`)
		: null;
}

/**
 * Focuses the first of `elements` that takes the focus, and returns it. Returns
 * `undefined`, and leaves the focus where it was, when none of them does.
 */
export function focusFirstOf(elements: Iterable<HTMLElement>): HTMLElement | undefined {
	for (const el of elements) {
		el.focus();
		if (activeElementOf(el) === el) return el;
	}
}

/**
 * Focuses the first control under `node` that takes the focus, and returns it. Returns
 * `undefined`, and leaves the focus where it was, when none of them does.
 */
export function focusFirst(node: HTMLElement): HTMLElement | undefined {
	return focusFirstOf(getFocusable(node));
}
