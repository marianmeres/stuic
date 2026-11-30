import { describe, expect, test } from "vitest";
import {
	computeAnchoredPlacement,
	isNextToAnchor,
	settledBox,
	type AnchoredPlacementInput,
	type PlacementRect,
} from "./manual-anchor-placement.js";

// Fast node tests for the pure geometry of placing an anchored box by hand (used when
// CSS Anchor Positioning put it outside its containing block or away from its anchor).

const rect = (
	left: number,
	top: number,
	right: number,
	bottom: number
): PlacementRect => ({
	left,
	top,
	right,
	bottom,
});

// A phone viewport and a 192x136 menu with a 4px gap: the numbers of the report this
// module was written for (a locale switcher at the right end of a sticky header).
// Most cases use DropdownMenu's fallback list (its index.css `position-try-fallbacks`).
const DROPDOWN = [
	"flip-inline",
	"bottom-span-right",
	"bottom-span-left",
	"bottom",
	"flip-block",
	"top-span-right",
	"top-span-left",
	"top",
	"left",
	"right",
];
const PHONE = rect(0, 0, 393, 693);
const input = (over: Partial<AnchoredPlacementInput> = {}): AnchoredPlacementInput => ({
	anchor: rect(263.4, 12, 325, 56),
	cb: PHONE,
	width: 192,
	height: 136,
	marginX: 4,
	marginY: 4,
	position: "bottom-span-right",
	fallbacks: DROPDOWN,
	...over,
});

describe("computeAnchoredPlacement", () => {
	test("keeps the preferred position when it fits: below, left edges aligned", () => {
		const p = computeAnchoredPlacement(input({ anchor: rect(16, 12, 80, 56) }));
		expect(p).toEqual({ position: "bottom-span-right", top: 56, left: 16 });
	});

	test("flips inline when the preferred position runs off the right edge", () => {
		// span-right would end at 263.4 + 200 = 463.4 > 393
		const p = computeAnchoredPlacement(input());
		// pinned by `right`, so its right edge stays on the trigger's whatever its width
		expect(p).toEqual({ position: "bottom-span-left", top: 56, right: 68 });
	});

	test("flips to the top when there is no room below, pinned by `bottom`", () => {
		const p = computeAnchoredPlacement(input({ anchor: rect(16, 640, 80, 684) }));
		// 693 - 640 = 53: the menu's margin box ends at the trigger's top edge
		expect(p).toEqual({ position: "top-span-right", bottom: 53, left: 16 });
	});

	test("a top position that fits is kept, and flips down when it does not", () => {
		const fitsAbove = input({
			anchor: rect(16, 400, 80, 444),
			position: "top-span-right",
		});
		expect(computeAnchoredPlacement(fitsAbove)).toEqual({
			position: "top-span-right",
			bottom: 293,
			left: 16,
		});
		const noRoomAbove = input({
			anchor: rect(16, 12, 80, 56),
			position: "top-span-right",
		});
		expect(computeAnchoredPlacement(noRoomAbove)).toEqual({
			position: "bottom-span-right",
			top: 56,
			left: 16,
		});
	});

	test("centered positions center the margin box on the trigger", () => {
		const p = computeAnchoredPlacement(
			input({ anchor: rect(150, 12, 250, 56), position: "bottom" })
		);
		// trigger center 200, margin box 200 wide
		expect(p).toEqual({ position: "bottom", top: 56, left: 100 });
	});

	test("left/right positions sit beside the trigger, vertically centered", () => {
		const p = computeAnchoredPlacement(
			input({ anchor: rect(250, 300, 300, 340), position: "left" })
		);
		// margin box 200x144: right edge on the trigger's left edge (393 - 250), centered on y=320
		expect(p).toEqual({ position: "left", top: 248, right: 143 });
	});

	test("slides sideways into the containing block when no discrete candidate fits", () => {
		// A 300px menu (margin box 308) on a 320px-wide screen, trigger in the middle:
		// neither edge alignment nor centering on the trigger stays inside.
		const p = computeAnchoredPlacement(
			input({
				cb: rect(0, 0, 320, 600),
				anchor: rect(40, 12, 100, 56),
				width: 300,
			})
		);
		expect(p).toEqual({ position: "bottom", top: 56, left: 0 });
	});

	test("returns null when the menu fits nowhere next to the trigger", () => {
		// wider than the containing block
		expect(
			computeAnchoredPlacement(input({ cb: rect(0, 0, 180, 693), width: 192 }))
		).toBeNull();
		// taller than the room above and below, and no room beside
		expect(
			computeAnchoredPlacement(input({ anchor: rect(100, 300, 300, 344), height: 400 }))
		).toBeNull();
	});

	test("force: the preferred placement is returned even when nothing fits", () => {
		const p = computeAnchoredPlacement(
			input({ anchor: rect(100, 300, 300, 344), height: 400, force: true })
		);
		expect(p).toEqual({ position: "bottom-span-right", top: 344, left: 100 });
	});

	test("insets are relative to the containing block, not the viewport", () => {
		// a transformed shell at (100, 50), 400x500
		const p = computeAnchoredPlacement(
			input({ cb: rect(100, 50, 500, 550), anchor: rect(120, 70, 180, 110) })
		);
		expect(p).toEqual({ position: "bottom-span-right", top: 60, left: 20 });
	});

	test("a zero-size anchor (ContextMenu's pointer point) works like any other", () => {
		const p = computeAnchoredPlacement(input({ anchor: rect(380, 600, 380, 600) }));
		// no room right or below the point: up and to the left of it
		expect(p).toEqual({ position: "top-span-left", bottom: 93, right: 13 });
	});

	test("an exact fit counts despite fractional rects", () => {
		// margin box 200 wide from 193.2 ends at 393.2: within the sub-pixel slack
		const p = computeAnchoredPlacement(input({ anchor: rect(193.2, 12, 325, 56) }));
		expect(p?.position).toBe("bottom-span-right");
	});
});

describe("computeAnchoredPlacement: fallback lists and margins", () => {
	// tooltip / popover index.css: `position-try-fallbacks`
	const TOOLTIP = [
		"top-span-right",
		"top-span-left",
		"flip-block",
		"bottom-span-right",
		"bottom-span-left",
		"left",
		"right",
	];

	test("a tooltip on a header button flips below, centered (no room above)", () => {
		// 88x32 tooltip, `my-1`: margin 0 sideways, 4 above and below
		const p = computeAnchoredPlacement({
			anchor: rect(138, 12, 187, 36),
			cb: PHONE,
			width: 88,
			height: 32,
			marginX: 0,
			marginY: 4,
			position: "top",
			fallbacks: TOOLTIP,
		});
		// top: anchor bottom; centered: (138 + 187) / 2 - 44 = 118.5
		expect(p).toEqual({ position: "bottom", top: 36, left: 118.5 });
	});

	test("the list is walked in order: the span variants on the same side come before the flip", () => {
		// centered above runs off the left edge, span-right above fits
		const p = computeAnchoredPlacement({
			anchor: rect(8, 300, 48, 340),
			cb: PHONE,
			width: 120,
			height: 30,
			marginX: 0,
			marginY: 4,
			position: "top",
			fallbacks: TOOLTIP,
		});
		expect(p).toEqual({ position: "top-span-right", bottom: 393, left: 8 });
	});

	test("default fallbacks are the three flips: flip-both turns bottom-span-right into top-span-left", () => {
		// bottom-right corner: only above, right-aligned fits
		const p = computeAnchoredPlacement({
			anchor: rect(330, 640, 380, 680),
			cb: PHONE,
			width: 192,
			height: 136,
			marginX: 4,
			marginY: 4,
			position: "bottom-span-right",
		});
		expect(p).toEqual({ position: "top-span-left", bottom: 53, right: 13 });
	});

	test("margins count per axis: beside the anchor uses marginX, below it marginY", () => {
		const base = {
			cb: PHONE,
			width: 100,
			height: 40,
			marginX: 10,
			marginY: 2,
			fallbacks: [],
		};
		// right of the anchor: the margin box starts on its right edge, centered on y
		expect(
			computeAnchoredPlacement({
				...base,
				anchor: rect(50, 300, 90, 340),
				position: "right",
			})
		).toEqual({ position: "right", top: 298, left: 90 });
		// below it: margin box 120x44, centered on x = 70
		expect(
			computeAnchoredPlacement({
				...base,
				anchor: rect(50, 300, 90, 340),
				position: "bottom",
			})
		).toEqual({ position: "bottom", top: 340, left: 10 });
	});

	test("an empty fallback list still slides a centered box into the CB before giving up", () => {
		const p = computeAnchoredPlacement({
			anchor: rect(0, 100, 40, 140),
			cb: PHONE,
			width: 100,
			height: 40,
			marginX: 0,
			marginY: 0,
			position: "bottom",
			fallbacks: [],
		});
		expect(p).toEqual({ position: "bottom", top: 140, left: 0 });
	});
});

describe("isNextToAnchor", () => {
	const anchor = rect(263.4, 12, 325, 56);

	test("a menu one offset below its trigger is attached", () => {
		expect(isNextToAnchor(anchor, rect(129, 60, 321, 196), 12)).toBe(true);
	});

	test("so is one still sliding in: zero height, on the trigger's edge", () => {
		expect(isNextToAnchor(anchor, rect(129, 56, 321, 56), 12)).toBe(true);
	});

	test("a diagonal position touches at the corner, one offset away on both axes", () => {
		// "bottom-right": entirely right of and below the trigger
		expect(isNextToAnchor(rect(100, 12, 160, 56), rect(164, 60, 356, 196), 12)).toBe(
			true
		);
	});

	test("a menu away from its trigger is not, whichever way it went", () => {
		expect(isNextToAnchor(anchor, rect(129, 260, 321, 396), 12)).toBe(false); // below, with a gap
		expect(isNextToAnchor(anchor, rect(129, -2944, 321, -2808), 12)).toBe(false); // far above
		expect(isNextToAnchor(anchor, rect(20, 60, 212, 196), 12)).toBe(false); // off to the side
	});

	test("overlapping the trigger counts as attached", () => {
		expect(isNextToAnchor(anchor, rect(129, 30, 321, 166), 12)).toBe(true);
	});
});

describe("settledBox", () => {
	const anchor = rect(263.4, 600, 325, 644);

	test("a menu below its trigger grows down", () => {
		// 20px of a 136px menu revealed so far
		expect(settledBox(anchor, rect(129, 646, 321, 666), 136)).toEqual(
			rect(129, 646, 321, 782)
		);
	});

	test("a menu above its trigger grows up", () => {
		expect(settledBox(anchor, rect(129, 578, 321, 598), 136)).toEqual(
			rect(129, 462, 321, 598)
		);
	});

	test("a menu beside its trigger grows both ways", () => {
		expect(settledBox(anchor, rect(60, 612, 252, 632), 136)).toEqual(
			rect(60, 554, 252, 690)
		);
	});

	test("a menu that already has its height is returned as is", () => {
		const box = rect(129, 648, 321, 784);
		expect(settledBox(anchor, box, 136)).toBe(box);
		expect(settledBox(anchor, box, 100)).toBe(box);
	});

	test("zero height on the trigger's bottom edge counts as below", () => {
		expect(settledBox(anchor, rect(129, 644, 321, 644), 136)).toEqual(
			rect(129, 644, 321, 780)
		);
	});
});
