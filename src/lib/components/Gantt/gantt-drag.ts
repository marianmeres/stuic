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
/** How close to the edge of the visible part (px) the chart starts to scroll. */
const EDGE = 32;
/** Scroll speed (px/s) with the pointer at the edge or past it. */
const MAX_SPEED = 900;

export interface PointerDragOptions {
	/** The scroll container. */
	viewport: HTMLElement;
	/** What covers the container's edges (px): the sticky label column and header. */
	insets?: { left: number; top: number };
	/**
	 * Which way the chart scrolls with the pointer at its edge: the ways in which the drag
	 * changes something. Default `"x"`.
	 */
	scroll?: "x" | "y" | "both";
	/**
	 * The pointer moved, or the chart scrolled under it. Never called for a press that
	 * stays a click. The position is kept within the visible part of the tracks, so a
	 * drag reaches what can be seen and scrolling is what extends it.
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
	{ viewport, insets, scroll = "x", onDrag, onEnd }: PointerDragOptions
): () => void {
	const { pointerId, clientX: startX, clientY: startY } = down;
	let x = startX;
	let y = startY;
	// "cancelled": Esc was hit, the button is still down
	let phase: "pressed" | "dragging" | "cancelled" | "done" = "pressed";
	let frame = 0;
	let lastTime = 0;
	const rest = { x: 0, y: 0 };

	/** The part of the tracks that is in view, in client coordinates. */
	function visible() {
		const r = viewport.getBoundingClientRect();
		const left = r.left + viewport.clientLeft;
		const top = r.top + viewport.clientTop;
		return {
			x: [left + (insets?.left ?? 0), left + viewport.clientWidth] as const,
			y: [top + (insets?.top ?? 0), top + viewport.clientHeight] as const,
		};
	}

	const within = (v: number, [min, max]: readonly [number, number]) =>
		Math.max(min, Math.min(max - 1, v));

	function report() {
		const area = visible();
		onDrag(within(x, area.x), within(y, area.y));
	}

	/**
	 * How hard the pointer pulls at an edge, -1..1. Only in the direction of the drag:
	 * one that starts at an edge and heads inwards must not scroll away from under it.
	 */
	function pull(at: number, start: number, [min, max]: readonly [number, number]) {
		const edge = Math.min(EDGE, (max - min) / 4);
		if (at > start && at > max - edge) return Math.min(1, (at - (max - edge)) / edge);
		if (at < start && at < min + edge) return Math.max(-1, (at - (min + edge)) / edge);
		return 0;
	}

	/** Whole px to scroll now. The scroll offsets drop fractions, so those are saved up. */
	function step(axis: "x" | "y", distance: number) {
		rest[axis] += distance;
		const px = Math.trunc(rest[axis]);
		rest[axis] -= px;
		return px;
	}

	// Runs for as long as the drag does: it scrolls at the edges, and it also picks up a
	// scroll that came from elsewhere (the wheel, the page) with the pointer at rest.
	function tick(time: number) {
		const seconds = lastTime ? Math.min(50, time - lastTime) / 1000 : 0;
		lastTime = time;
		const area = visible();
		const distance = MAX_SPEED * seconds;
		const dx = scroll === "y" ? 0 : step("x", pull(x, startX, area.x) * distance);
		const dy = scroll === "x" ? 0 : step("y", pull(y, startY, area.y) * distance);
		if (dx) viewport.scrollLeft += dx;
		if (dy) viewport.scrollTop += dy;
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
