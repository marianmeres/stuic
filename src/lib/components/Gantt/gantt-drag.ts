/**
 * One mouse drag over the chart, from the press to the release: the part that knows
 * about pointers and scrolling and nothing about dates. The component turns the
 * positions it reports into days.
 *
 * Mouse only, on purpose. A finger (or a pen) dragged over the chart scrolls it, and
 * taking that over would leave a wide chart with no way to scroll on a phone.
 */

/** Movement (px) that turns a press into a drag. Less than that stays a click. */
const THRESHOLD = 4;
/** How close to the edge of the visible track (px) the chart starts to scroll. */
const EDGE = 32;
/** Scroll speed (px/s) with the pointer at the edge or past it. */
const MAX_SPEED = 900;

export interface PointerDragOptions {
	/** The scroll container. */
	viewport: HTMLElement;
	/** Width (px) of what covers the container's left side: the sticky label column. */
	insetLeft?: number;
	/**
	 * The pointer moved, or the chart scrolled under it. Never called for a press that
	 * stays a click. `x` is kept within the visible track, so a drag covers what can be
	 * seen and scrolling is what extends it.
	 */
	onDrag: (x: number, y: number) => void;
	/** The drag is over: released (`true`), or given up (`false`). Only after an `onDrag`. */
	onEnd: (released: boolean) => void;
}

/** Can this `pointerdown` begin a drag? The main mouse button, with no menu on it. */
export function isDragPress(e: PointerEvent): boolean {
	// ctrl + click is the context menu on macOS
	return e.pointerType === "mouse" && e.button === 0 && !e.ctrlKey;
}

/**
 * Follows the pointer from `down` on. Returns a function that gives the drag up (for a
 * component that goes away in the middle of one).
 */
export function startPointerDrag(
	down: PointerEvent,
	{ viewport, insetLeft = 0, onDrag, onEnd }: PointerDragOptions
): () => void {
	const { pointerId, clientX: startX, clientY: startY } = down;
	let x = startX;
	let y = startY;
	// "cancelled": Esc was hit, the button is still down
	let phase: "pressed" | "dragging" | "cancelled" | "done" = "pressed";
	let frame = 0;
	let lastTime = 0;
	let scrollRest = 0;

	/** The part of the track that is in view, in client coordinates. */
	function visibleX(): [number, number] {
		const left = viewport.getBoundingClientRect().left + viewport.clientLeft;
		return [left + insetLeft, left + viewport.clientWidth];
	}

	function report() {
		const [left, right] = visibleX();
		onDrag(Math.max(left, Math.min(right - 1, x)), y);
	}

	// Runs for as long as the drag does: it scrolls at the edges, and it also picks up a
	// scroll that came from elsewhere (the wheel, the page) with the pointer at rest.
	function tick(time: number) {
		const seconds = lastTime ? Math.min(50, time - lastTime) / 1000 : 0;
		lastTime = time;
		const [left, right] = visibleX();
		const edge = Math.min(EDGE, (right - left) / 4);
		// only in the direction of the drag: one that starts at an edge and heads
		// inwards must not scroll away from under the pointer
		let speed = 0;
		if (x > startX && x > right - edge) speed = (x - (right - edge)) / edge;
		else if (x < startX && x < left + edge) speed = (x - (left + edge)) / edge;
		// `scrollLeft` drops fractions, so a slow scroll has to save them up
		scrollRest += Math.max(-1, Math.min(1, speed)) * MAX_SPEED * seconds;
		const px = Math.trunc(scrollRest);
		scrollRest -= px;
		if (px) viewport.scrollLeft += px;
		report();
		if (phase === "dragging") frame = requestAnimationFrame(tick);
	}

	function begin() {
		phase = "dragging";
		try {
			// keeps the moves coming from outside the page, and hovers off the bars
			viewport.setPointerCapture(pointerId);
		} catch {
			/* best effort: a synthetic pointer has no id to capture */
		}
		frame = requestAnimationFrame(tick);
	}

	function finish() {
		phase = "done";
		cancelAnimationFrame(frame);
		for (const [type, fn] of listeners) window.removeEventListener(type, fn, true);
	}

	function giveUp() {
		const dragging = phase === "dragging";
		finish();
		if (dragging) onEnd(false);
	}

	// The browser turns the release into a click on whatever is there. After a drag
	// nobody clicked anything. It is dispatched right after the release, so one task
	// later there is nothing left to swallow.
	function swallowClick() {
		const swallow = (e: Event) => {
			e.preventDefault();
			e.stopImmediatePropagation();
		};
		window.addEventListener("click", swallow, { capture: true, once: true });
		setTimeout(() => window.removeEventListener("click", swallow, { capture: true }));
	}

	function onMove(e: PointerEvent) {
		if (e.pointerId !== pointerId) return;
		// released where nobody could tell us (over an iframe, behind a native dialog)
		if (!e.buttons) return giveUp();
		x = e.clientX;
		y = e.clientY;
		if (phase === "pressed" && Math.hypot(x - startX, y - startY) >= THRESHOLD) begin();
		if (phase === "dragging") report();
	}

	function onUp(e: PointerEvent) {
		if (e.pointerId !== pointerId) return;
		const was = phase;
		if (was === "dragging") {
			x = e.clientX;
			y = e.clientY;
			report();
		}
		finish();
		if (was === "pressed") return;
		swallowClick();
		if (was === "dragging") onEnd(true);
	}

	function onCancel(e: PointerEvent) {
		if (e.pointerId === pointerId) giveUp();
	}

	function onKeydown(e: KeyboardEvent) {
		if (e.key !== "Escape" || phase !== "dragging") return;
		// this Esc is spent: a dialog around the chart must not close on it too
		e.preventDefault();
		e.stopPropagation();
		// the listeners stay until the release, whose click is still to be swallowed
		phase = "cancelled";
		cancelAnimationFrame(frame);
		onEnd(false);
	}

	// no text selection along the way, and no native drag of a link
	const prevent = (e: Event) => e.preventDefault();

	const listeners = [
		["pointermove", onMove],
		["pointerup", onUp],
		["pointercancel", onCancel],
		["keydown", onKeydown],
		["selectstart", prevent],
		["dragstart", prevent],
	] as [string, EventListener][];
	for (const [type, fn] of listeners) window.addEventListener(type, fn, true);

	return giveUp;
}
