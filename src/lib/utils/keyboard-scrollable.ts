import { activeElementOf, hasFocusable, isScrollContainer } from "./focusable.js";

/**
 * An attachment for a scroll container: while its content overflows and it holds no
 * control, the container has `tabindex="0"`, so that the keyboard can reach it and
 * scroll it.
 *
 * Chromium makes such a container a Tab stop on its own. WebKit does not, and there a
 * long text could not be scrolled without a pointer. With the attribute every browser
 * does the same.
 *
 * A `tabindex` the element has already is the author's word, and is left alone.
 *
 * This module is internal: it is not re-exported from `utils/index.ts`.
 */
export function keyboardScrollable(el: HTMLElement): () => void {
	// whether the tabindex on the element is the one set here
	let own = false;

	function sync(): void {
		const tabindex = el.getAttribute("tabindex");
		// replaced by somebody else's in the meantime
		if (own && tabindex !== "0") own = false;
		if (!own && tabindex !== null) return;

		const wanted = isScrollContainer(el) && !hasFocusable(el);
		if (wanted === own) return;
		if (wanted) {
			el.setAttribute("tabindex", "0");
		} else {
			// Taking it away blurs the element. Not under the person scrolling it (the
			// window was resized): `focusout` comes back here.
			if (activeElementOf(el) === el) return;
			el.removeAttribute("tabindex");
		}
		own = wanted;
	}

	// The size of the content changes without the size of the container: its children
	// are watched as well.
	const sizes = new ResizeObserver(sync);
	function watchSizes(): void {
		sizes.disconnect();
		sizes.observe(el);
		for (const child of el.children) sizes.observe(child);
	}

	// Children come and go (a control among them), a text changes, and a control is
	// switched on or off. The answer waits for the next frame: `sync()` measures, and a
	// text that streams in changes many times between two frames.
	let frame = 0;
	const content = new MutationObserver((records) => {
		if (records.some((r) => r.type === "childList" && r.target === el)) watchSizes();
		frame ||= requestAnimationFrame(() => {
			frame = 0;
			sync();
		});
	});
	content.observe(el, {
		childList: true,
		subtree: true,
		characterData: true,
		attributes: true,
		attributeFilter: [
			"disabled",
			"hidden",
			"inert",
			"href",
			"tabindex",
			"contenteditable",
		],
	});

	el.addEventListener("focusout", sync);

	watchSizes();
	sync();

	return () => {
		sizes.disconnect();
		content.disconnect();
		cancelAnimationFrame(frame);
		el.removeEventListener("focusout", sync);
		if (own && el.getAttribute("tabindex") === "0") el.removeAttribute("tabindex");
	};
}
