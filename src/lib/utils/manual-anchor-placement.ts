/**
 * Placing an anchor-positioned, `position: fixed` box next to its anchor by
 * hand, for when the engine put it somewhere else.
 *
 * CSS Anchor Positioning is not trusted blindly, because engines misplace
 * anchored boxes that plainly fit:
 *
 * - WebKit 27.2 (Safari on iOS and macOS; the iOS 26.1, 26.5 and 27.0 simulators
 *   do not show it): once `<body>` or `<html>` has been `position: fixed`, which
 *   is how many scroll locks work (`BodyScroll` did too, before it switched to
 *   `overflow: hidden`), a fixed anchored box is laid out lower than its anchor
 *   by the page's scroll offset, for the rest of
 *   the page's life. It happens whenever the anchor has a layer of its own or sits
 *   inside one (a positioned, sticky, clipping or translucent ancestor). At the top
 *   of the page nothing shows; scrolled, the box lands mid-page or off-screen.
 * - Chromium settles on a `position-try-fallbacks` option while a box that
 *   animates its height is still small, and leaves it growing out of the viewport.
 *
 * So the users (DropdownMenu, tooltip, popover, spotlight) check the engine's
 * result ({@link isAnchoredBoxPlaced}) and, when it is wrong but the box fits next
 * to its anchor, place it from the anchor's rect with explicit insets and no
 * anchoring ({@link placeManually}). That leaves the engine nothing to get wrong.
 *
 * The geometry ({@link computeAnchoredPlacement}) is pure and node-tested.
 *
 * @module
 */

import { fixedContainingBlockRect } from "./containing-block.js";

/** A box in some coordinate space (structurally a `DOMRect`). */
export interface PlacementRect {
	left: number;
	top: number;
	right: number;
	bottom: number;
}

/**
 * Explicit insets for a `position: fixed` box, in px relative to its containing
 * block. They position the MARGIN box (the box keeps its margin, i.e. its gap to
 * the anchor), and an unset side is `auto`.
 *
 * The side facing the anchor is always the one that is set: a box above its
 * anchor is pinned by `bottom`, a right-aligned one by `right`. That keeps it
 * flush with the anchor whatever its final size turns out to be.
 */
export interface AnchoredPlacement {
	/** The position in use (`top`, `bottom-span-left`, `left`, …) */
	position: string;
	top?: number;
	right?: number;
	bottom?: number;
	left?: number;
}

export interface AnchoredPlacementInput {
	/** The anchor's box */
	anchor: PlacementRect;
	/** The containing block of the fixed box: the viewport, or a CB-forming ancestor */
	cb: PlacementRect;
	/** Border-box width */
	width: number;
	/** Border-box height, settled (not a mid-animation value) */
	height: number;
	/** Horizontal margin on each side: the gap to the anchor when beside it */
	marginX: number;
	/** Vertical margin on each side: the gap to the anchor when above or below it */
	marginY: number;
	/**
	 * Preferred position, one of the twelve the library offers: `top`, `bottom`,
	 * `{top,bottom}-{left,right}` (diagonal), `{top,bottom}-span-{left,right}`
	 * (edge-aligned), `left`, `right`.
	 */
	position: string;
	/**
	 * What to try after `position`, in order: position names, or a flip of the
	 * preferred position (`flip-block`, `flip-inline`, `flip-both`). Mirror the
	 * box's own `position-try-fallbacks`, so a hand-placed box lands where the
	 * engine was supposed to put it. Default: the three flips.
	 */
	fallbacks?: readonly string[];
	/**
	 * Return the preferred placement when nothing fits, instead of `null`. Used
	 * while the box is already placed by hand and has to keep following its anchor.
	 */
	force?: boolean;
}

type Block = "top" | "bottom";
type Inline = "center" | "left" | "right" | "span-left" | "span-right";
type Parsed = { side: Block; align: Inline } | { side: "left" | "right"; align: null };

const INLINE = new Set<string>(["left", "right", "span-left", "span-right"]);

/** Sub-pixel slack: rects come back fractional, an exact fit must count as one. */
const EPSILON = 0.5;

const DEFAULT_FALLBACKS = ["flip-block", "flip-inline", "flip-both"] as const;

function parse(position: string): Parsed {
	if (position === "left" || position === "right") {
		return { side: position, align: null };
	}
	const side: Block = position.startsWith("top") ? "top" : "bottom";
	const rest = position.slice(side.length + 1);
	return { side, align: INLINE.has(rest) ? (rest as Inline) : "center" };
}

function name(p: Parsed): string {
	if (p.align === null) return p.side;
	return p.align === "center" ? p.side : `${p.side}-${p.align}`;
}

const SWAP: Record<string, string> = {
	left: "right",
	right: "left",
	"span-left": "span-right",
	"span-right": "span-left",
	center: "center",
};

function flipInline(position: string): string {
	const p = parse(position);
	if (p.align === null) return SWAP[p.side];
	return name({ side: p.side, align: SWAP[p.align] as Inline });
}

function flipBlock(position: string): string {
	const p = parse(position);
	if (p.align === null) return p.side;
	return name({ side: p.side === "top" ? "bottom" : "top", align: p.align });
}

function resolveFallback(position: string, fallback: string): string {
	if (fallback === "flip-block") return flipBlock(position);
	if (fallback === "flip-inline") return flipInline(position);
	if (fallback === "flip-both") return flipBlock(flipInline(position));
	return fallback;
}

const round = (n: number) => Math.round(n * 100) / 100;

/** Margin box of the box at a placement, plus which of its sides face the anchor. */
function boxAt(position: string, o: AnchoredPlacementInput) {
	const p = parse(position);
	const w = o.width + 2 * o.marginX;
	const h = o.height + 2 * o.marginY;
	const a = o.anchor;
	let left: number;
	let top: number;
	let pinX: "left" | "right";
	let pinY: "top" | "bottom";

	if (p.align === null) {
		// beside the anchor, vertically centered on it
		top = (a.top + a.bottom) / 2 - h / 2;
		pinY = "top";
		if (p.side === "left") {
			left = a.left - w;
			pinX = "right";
		} else {
			left = a.right;
			pinX = "left";
		}
	} else {
		if (p.side === "bottom") {
			top = a.bottom;
			pinY = "top";
		} else {
			top = a.top - h;
			pinY = "bottom";
		}
		switch (p.align) {
			case "span-right": // left edges aligned
				left = a.left;
				pinX = "left";
				break;
			case "span-left": // right edges aligned
				left = a.right - w;
				pinX = "right";
				break;
			case "right": // diagonal: entirely right of the anchor
				left = a.right;
				pinX = "left";
				break;
			case "left": // diagonal: entirely left of the anchor
				left = a.left - w;
				pinX = "right";
				break;
			default: // centered on the anchor
				left = (a.left + a.right) / 2 - w / 2;
				pinX = "left";
		}
	}

	return { left, top, right: left + w, bottom: top + h, pinX, pinY };
}

type Box = ReturnType<typeof boxAt>;

function fits(b: PlacementRect, cb: PlacementRect): boolean {
	return (
		b.left >= cb.left - EPSILON &&
		b.right <= cb.right + EPSILON &&
		b.top >= cb.top - EPSILON &&
		b.bottom <= cb.bottom + EPSILON
	);
}

function toPlacement(position: string, b: Box, cb: PlacementRect): AnchoredPlacement {
	const out: AnchoredPlacement = { position };
	if (b.pinY === "top") out.top = round(b.top - cb.top);
	else out.bottom = round(cb.bottom - b.bottom);
	if (b.pinX === "left") out.left = round(b.left - cb.left);
	else out.right = round(cb.right - b.right);
	return out;
}

/**
 * Whether a box is attached to its anchor: on each axis the two either overlap or
 * are at most `tolerance` apart. Every position the library offers, diagonal ones
 * included, keeps the box's margin box touching the anchor, so a box that fails
 * this was not put where its position says.
 */
export function isNextToAnchor(
	anchor: PlacementRect,
	box: PlacementRect,
	tolerance: number
): boolean {
	const dx = Math.max(0, anchor.left - box.right, box.left - anchor.right);
	const dy = Math.max(0, anchor.top - box.bottom, box.top - anchor.bottom);
	return dx <= tolerance && dy <= tolerance;
}

/**
 * The box a box that is still growing (a slide-in) will occupy once it has its
 * full `height`: the same box, grown away from the anchor (down when it sits
 * below the anchor, up when above, both ways when beside it).
 */
export function settledBox(
	anchor: PlacementRect,
	box: PlacementRect,
	height: number
): PlacementRect {
	const grow = height - (box.bottom - box.top);
	if (grow <= 0) return box;
	if (box.top >= anchor.bottom - 1) return { ...box, bottom: box.bottom + grow };
	if (box.bottom <= anchor.top + 1) return { ...box, top: box.top - grow };
	return { ...box, top: box.top - grow / 2, bottom: box.bottom + grow / 2 };
}

/**
 * Where to put the box so that it sits next to its anchor and inside the
 * containing block.
 *
 * Candidates, first fit wins: `position`, then `fallbacks`. If none of those
 * fits, a box that has room above or below the anchor is slid sideways into the
 * containing block: that is the one thing a discrete position-try list cannot
 * do, and it keeps a wide box on a narrow screen attached to its anchor.
 *
 * Returns `null` when the box fits nowhere next to the anchor (the caller has its
 * own answer to that, e.g. a centered modal), unless `force` asks for the
 * preferred placement regardless.
 */
export function computeAnchoredPlacement(
	o: AnchoredPlacementInput
): AnchoredPlacement | null {
	const { cb, position } = o;

	const candidates = [
		position,
		...(o.fallbacks ?? DEFAULT_FALLBACKS).map((f) => resolveFallback(position, f)),
	].filter((c, i, all) => all.indexOf(c) === i);

	for (const c of candidates) {
		const b = boxAt(c, o);
		if (fits(b, cb)) return toPlacement(c, b, cb);
	}

	// Nothing fits as is. Below or above the anchor, slide it into the CB.
	const preferred = parse(position);
	const first: Block = preferred.align === null ? "bottom" : preferred.side;
	const w = o.width + 2 * o.marginX;
	if (w <= cb.right - cb.left + EPSILON) {
		for (const side of [first, first === "bottom" ? "top" : "bottom"] as Block[]) {
			const b = boxAt(side, o);
			if (b.top < cb.top - EPSILON || b.bottom > cb.bottom + EPSILON) continue;
			const left = Math.min(Math.max(b.left, cb.left), cb.right - w);
			return toPlacement(side, { ...b, left, right: left + w, pinX: "left" }, cb);
		}
	}

	return o.force ? toPlacement(position, boxAt(position, o), cb) : null;
}

// ---------------------------------------------------------------------------
// DOM side
// ---------------------------------------------------------------------------

/** How far (px) beyond its own margin an anchored box may sit from its anchor and
 *  still count as attached to it: room for a consumer's own spacing. */
const ATTACHED_SLACK = 8;

export interface AnchoredBoxOptions {
	/** The containing block's rect, when measured empirically (default: computed,
	 *  see {@link fixedContainingBlockRect}) */
	cb?: DOMRectReadOnly;
	/** The box's settled border-box height, when it is still growing (a slide-in) */
	height?: number;
	/** Gap to the anchor when beside it (default: the box's computed `margin-left`) */
	marginX?: number;
	/** Gap to the anchor when above/below it (default: the box's computed `margin-top`) */
	marginY?: number;
}

export interface PlaceManuallyOptions extends AnchoredBoxOptions {
	/** Preferred position (see {@link AnchoredPlacementInput.position}) */
	position: string;
	/** See {@link AnchoredPlacementInput.fallbacks} */
	fallbacks?: readonly string[];
	/** See {@link AnchoredPlacementInput.force} */
	force?: boolean;
}

/**
 * The anchor, the box and the containing block as rects in the containing block's
 * own layout px, which is the space a fixed box's insets live in. Rects come back
 * in visual px: the two differ by the CB's origin and, inside a scaled CB
 * ancestor (a zoom/preview wrapper), by its scale. offsetWidth is integer-rounded,
 * so a sub-pixel difference is not a scale.
 */
export function localRects(
	box: HTMLElement,
	anchor: Element,
	cbRect: DOMRectReadOnly = fixedContainingBlockRect(box)
): { anchor: PlacementRect; box: PlacementRect; cb: PlacementRect; scale: number } {
	const b = box.getBoundingClientRect();
	const layout = box.offsetWidth;
	const scale = layout && Math.abs(b.width - layout) > 1 ? b.width / layout : 1;
	const local = (r: PlacementRect) => ({
		left: (r.left - cbRect.left) / scale,
		top: (r.top - cbRect.top) / scale,
		right: (r.right - cbRect.left) / scale,
		bottom: (r.bottom - cbRect.top) / scale,
	});
	return {
		anchor: local(anchor.getBoundingClientRect()),
		box: local(b),
		cb: local(cbRect),
		scale,
	};
}

function margins(box: HTMLElement, o: AnchoredBoxOptions) {
	if (o.marginX !== undefined && o.marginY !== undefined) {
		return { marginX: o.marginX, marginY: o.marginY };
	}
	const cs = getComputedStyle(box);
	return {
		marginX: o.marginX ?? (parseFloat(cs.marginLeft) || 0),
		marginY: o.marginY ?? (parseFloat(cs.marginTop) || 0),
	};
}

/**
 * Whether the engine put an anchored box where it can stay: inside its containing
 * block and attached to its anchor. A corrective `transform` the caller applied
 * (e.g. `clampIntoViewport`) is ignored: this judges the engine's position.
 *
 * The box must be laid out (`display` other than `none`).
 */
export function isAnchoredBoxPlaced(
	box: HTMLElement,
	anchor: Element,
	o: AnchoredBoxOptions = {}
): boolean {
	const transform = box.style.transform;
	if (transform) box.style.transform = "";
	try {
		const { anchor: a, box: b, cb } = localRects(box, anchor, o.cb);
		const { marginX, marginY } = margins(box, o);
		const full = o.height === undefined ? b : settledBox(a, b, o.height);
		return (
			fits(full, cb) && isNextToAnchor(a, b, Math.max(marginX, marginY) + ATTACHED_SLACK)
		);
	} finally {
		if (transform) box.style.transform = transform;
	}
}

function samePlacement(a: AnchoredPlacement, b: AnchoredPlacement): boolean {
	return (
		a.position === b.position &&
		a.top === b.top &&
		a.right === b.right &&
		a.bottom === b.bottom &&
		a.left === b.left
	);
}

function computeFor(
	box: HTMLElement,
	anchor: Element,
	o: PlaceManuallyOptions
): AnchoredPlacement | null {
	const { anchor: a, cb } = localRects(box, anchor, o.cb);
	return computeAnchoredPlacement({
		anchor: a,
		cb,
		width: box.offsetWidth,
		height: o.height ?? box.offsetHeight,
		...margins(box, o),
		position: o.position,
		fallbacks: o.fallbacks,
		force: o.force,
	});
}

/** The anchored inline styles a hand-placed box gave up, to be put back. */
const saved = new WeakMap<HTMLElement, { anchor: string; tryFallbacks: string }>();

const SIDES = ["top", "right", "bottom", "left"] as const;

/**
 * Switch a box to explicit insets: `position-anchor` goes (and with it anything
 * the engine would do with the box: `position-area` is inert without a default
 * anchor), `position-try-fallbacks: none` keeps the engine from flipping the
 * insets, and `data-placement="manual"` says so. {@link restoreAnchoring} undoes
 * it.
 */
export function applyManualPlacement(box: HTMLElement, p: AnchoredPlacement): void {
	if (!saved.has(box)) {
		saved.set(box, {
			anchor: box.style.getPropertyValue("position-anchor"),
			tryFallbacks: box.style.getPropertyValue("position-try-fallbacks"),
		});
	}
	box.style.removeProperty("position-anchor");
	box.style.setProperty("position-try-fallbacks", "none");
	for (const side of SIDES) {
		const v = p[side];
		if (v === undefined) box.style.removeProperty(side);
		else box.style.setProperty(side, `${v}px`);
	}
	box.dataset.placement = "manual";
}

/** Put back what {@link applyManualPlacement} took (no-op for an anchored box). */
export function restoreAnchoring(box: HTMLElement): void {
	const s = saved.get(box);
	if (!s) return;
	saved.delete(box);
	for (const side of SIDES) box.style.removeProperty(side);
	if (s.anchor) box.style.setProperty("position-anchor", s.anchor);
	if (s.tryFallbacks) box.style.setProperty("position-try-fallbacks", s.tryFallbacks);
	else box.style.removeProperty("position-try-fallbacks");
	delete box.dataset.placement;
}

/** Whether {@link applyManualPlacement} placed this box. */
export function isPlacedManually(box: HTMLElement): boolean {
	return saved.has(box);
}

/**
 * Place a box next to its anchor by hand (see {@link applyManualPlacement}).
 * Returns the placement, or `null` (and leaves the box as it was) when it fits
 * nowhere next to the anchor and `force` is not set.
 *
 * Switching to insets changes the box's available width (anchored, it is the
 * `position-area`; placed, the CB minus the inset), so its content can reflow:
 * the box is measured again once placed and moved if the new size asks for it.
 */
export function placeManually(
	box: HTMLElement,
	anchor: Element,
	o: PlaceManuallyOptions
): AnchoredPlacement | null {
	const transform = box.style.transform;
	if (transform) box.style.transform = "";
	try {
		const p = computeFor(box, anchor, o);
		if (!p) return null;
		applyManualPlacement(box, p);
		const again = computeFor(box, anchor, { ...o, force: true });
		if (again && !samePlacement(again, p)) {
			applyManualPlacement(box, again);
			return again;
		}
		return p;
	} finally {
		if (transform) box.style.transform = transform;
	}
}

/**
 * Calls `update` (at most once per frame) whenever something scrolls, other than
 * the box's own content, or the window resizes: either can move the anchor, and a
 * hand-placed box does not follow it on its own. Returns the stop function.
 */
export function followAnchor(box: HTMLElement, update: () => void): () => void {
	let frame = 0;
	const schedule = (e: Event) => {
		if (e.target instanceof Node && box.contains(e.target)) return;
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(update);
	};
	window.addEventListener("scroll", schedule, { capture: true, passive: true });
	window.addEventListener("resize", schedule, { passive: true });
	return () => {
		cancelAnimationFrame(frame);
		window.removeEventListener("scroll", schedule, { capture: true });
		window.removeEventListener("resize", schedule);
	};
}
