import {
	activeElementOf,
	focusFirst,
	focusFirstOf,
	getFocusable,
	getScrollers,
	inTabOrder,
} from "../utils/focusable.js";

/**
 * Options for the focus trap action.
 */
export interface FocusTrapOptions {
	enabled?: boolean;
	autoFocusFirst?: boolean;
}

const defaults: FocusTrapOptions = { enabled: true, autoFocusFirst: true };

// One reading of the options, for the setup and for every update.
function resolve(options?: FocusTrapOptions) {
	const merged = { ...defaults, ...(options ?? {}) };
	return { enabled: merged.enabled !== false, autoFocusFirst: !!merged.autoFocusFirst };
}

const isRadio = (el: Element): el is HTMLInputElement =>
	el instanceof HTMLInputElement && el.type === "radio";

/** Radios of one group share one Tab stop. A radio with no `name` is a group by itself. */
const inSameRadioGroup = (a: Element, b: Element): boolean =>
	a !== b &&
	isRadio(a) &&
	isRadio(b) &&
	!!a.name &&
	a.name === b.name &&
	a.form === b.form;

/**
 * Those of `controls` the Tab key can stop at when it is pressed on `active`. A radio
 * group is one stop: the key leaves the group `active` is in, and in any other group it
 * stops at the checked radio (at any of them when none is checked).
 */
function tabStops(controls: HTMLElement[], active: Element): HTMLElement[] {
	return controls.filter((el) => {
		if (!isRadio(el) || el === active) return true;
		if (inSameRadioGroup(el, active)) return false;
		return (
			el.checked ||
			!controls.some(
				(other) => isRadio(other) && other.checked && inSameRadioGroup(el, other)
			)
		);
	});
}

/** Those of `stops` that lie past `from` in the direction of travel, the nearest first. */
function ahead(stops: HTMLElement[], from: Element, back: boolean): HTMLElement[] {
	const i = stops.indexOf(from as HTMLElement);
	let rest: HTMLElement[];
	if (i >= 0) {
		rest = back ? stops.slice(0, i) : stops.slice(i + 1);
	} else {
		// `from` is no stop itself (the container, an element with tabindex="-1"), so its
		// place in the document decides. What it contains comes after it.
		const side = back
			? Node.DOCUMENT_POSITION_PRECEDING
			: Node.DOCUMENT_POSITION_FOLLOWING;
		rest = stops.filter((el) => from.compareDocumentPosition(el) & side);
	}
	return back ? rest.reverse() : rest;
}

/**
 * A Svelte action that traps keyboard focus within a container element.
 *
 * Prevents focus from leaving the container when using Tab/Shift+Tab navigation.
 * Useful for modals, dialogs, and other overlay components for accessibility compliance.
 *
 * Features:
 * - Auto-focuses the first control on mount, and when the trap is switched on
 * - Respects tabindex ordering
 * - Looks at the content when the key is pressed, so content that is added, removed,
 *   enabled, disabled, shown or hidden later needs nothing
 * - Counts only controls that can take the focus: not a disabled, hidden or inert one,
 *   and none with a negative tabindex
 * - A radio group is one Tab stop, as it is for the browser
 * - A scroll container with no control in it is not jumped over where the browser makes
 *   it a Tab stop (Chromium does, so that the keyboard can scroll it)
 * - Leaves a Tab alone that a control kept for itself (`event.preventDefault()`)
 *
 * The trap acts on the Tab key only, and only while the focus is inside the container.
 * It does not hold the focus in a container with no control in it, and it does not bring
 * the focus back from outside.
 *
 * @remarks
 * This action intentionally uses the Svelte-4-style `(node, options)` signature with an
 * `{ update, destroy }` return shape rather than the newer `.svelte.ts` + `$effect` pattern
 * used by other actions in this library. It's legacy code imported from a pre-Svelte-5
 * project and is kept as-is for backwards compatibility. Svelte 5 still supports this
 * pattern as a first-class API, so there's no rush to convert.
 *
 * @param node - The container element to trap focus within
 * @param options - Configuration options
 * @param options.enabled - Whether the trap is active (default: true)
 * @param options.autoFocusFirst - Auto-focus first focusable element (default: true)
 * @returns Svelte action lifecycle methods
 *
 * @example
 * ```svelte
 * <div use:focusTrap>
 *   <button>First (focused on mount)</button>
 *   <input type="text" />
 *   <button>Last (Tab wraps to First)</button>
 * </div>
 *
 * <!-- With options -->
 * <div use:focusTrap={{ enabled: isOpen, autoFocusFirst: false }}>
 *   ...
 * </div>
 * ```
 */
export function focusTrap(node: HTMLElement, options: FocusTrapOptions = {}) {
	let { enabled, autoFocusFirst } = resolve(options);

	// The key is handled on the container, and what is in it is looked at then: a list
	// made earlier goes stale without a child being added or removed (a button gets
	// enabled, a section gets hidden, the content grows and starts to scroll).
	function onKeydown(e: KeyboardEvent): void {
		if (!enabled) return;
		if (e.key !== "Tab" && e.code !== "Tab") return;
		// A control kept this Tab for itself (the `typeahead` action does, to accept its
		// suggestion): the browser moves nothing.
		if (e.defaultPrevented) return;

		const active = activeElementOf(node);
		if (!active || !node.contains(active)) return;
		const back = e.shiftKey;

		// Nothing in here is known to take the Tab key, so there is nothing to hold the
		// focus on. Something may take it all the same (a custom element with controls in
		// its shadow tree), and must stay reachable.
		const controls = getFocusable(node);
		if (!controls.length) return;

		// A control lies ahead: the browser's own move stays inside. The usual case.
		const stops = tabStops(controls, active);
		if (ahead(stops, active, back).length) return;

		// Past the last control (or before the first). A scroll container with no control
		// in it may still lie ahead, and is a Tab stop in Chromium.
		const scrollers = getScrollers(node);
		const all = inTabOrder([
			...stops,
			...scrollers.filter((el) => !controls.some((control) => el.contains(control))),
		]);

		// Not from a place this trap does not know, though. A custom element may have Tab
		// stops of its own in its shadow tree, and the browser alone knows whether one of
		// them is left.
		const known =
			active === node ||
			all.includes(active as HTMLElement) ||
			scrollers.includes(active as HTMLElement) ||
			(active.getAttribute("tabindex") || "").startsWith("-");
		if (!known) return;

		// Around to the other end. Whether a scroll container takes the focus is for the
		// browser to say, so each stop is tried in turn.
		e.preventDefault();
		focusFirstOf([...ahead(all, active, back), ...(back ? [...all].reverse() : all)]);
	}

	node.addEventListener("keydown", onKeydown);

	if (enabled && autoFocusFirst) focusFirst(node);

	// Lifecycle
	return {
		update(options: FocusTrapOptions = {}) {
			const was = enabled;
			({ enabled, autoFocusFirst } = resolve(options));
			// Switched on: as on mount. Not on any other change, which would take the
			// focus away from where the person is.
			if (enabled && !was && autoFocusFirst) focusFirst(node);
		},
		destroy() {
			node.removeEventListener("keydown", onKeydown);
		},
	};
}
