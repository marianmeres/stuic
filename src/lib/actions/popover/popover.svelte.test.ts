import { render } from "vitest-browser-svelte";
import { expect, test } from "vitest";
// the real `transition-property: opacity`: without it the inline transition-duration
// animates every property change, the placement tests' stand-in included
import "./index.css";
import Fixture from "./popover.container.fixture.svelte";
import PlacementFixture from "./popover.placement.fixture.svelte";

// Issue-C guarantee for the popover action: the optional `container` option
// portals the popover element into the given shell (so it can interleave with
// the shell's stacking context); without it, the default stays document.body.

const popoverEl = () =>
	document.querySelector<HTMLElement>(".stuic-popover, .stuic-popover-fallback");

test("default: popover is appended to document.body", async () => {
	const screen = await render(Fixture, { open: true });
	await expect.poll(() => popoverEl(), { timeout: 2000 }).toBeTruthy();
	// anchored mode appends the popover element itself; fallback wraps it —
	// either way the top-most created node must live directly under body
	const el = popoverEl()!;
	const topMost = el.classList.contains("stuic-popover")
		? el
		: el.closest(".stuic-popover-wrapper")!;
	expect(topMost.parentElement).toBe(document.body);
	await screen.rerender({ open: false });
	await expect.poll(() => popoverEl(), { timeout: 2000 }).toBeNull();
});

test("container option portals the popover into the shell", async () => {
	const screen = await render(Fixture, { open: true, useContainer: true });
	await expect.poll(() => popoverEl(), { timeout: 2000 }).toBeTruthy();
	const shell = screen.getByTestId("shell").element();
	expect(shell.contains(popoverEl()!)).toBe(true);
	await screen.rerender({ open: false, useContainer: true });
	await expect.poll(() => popoverEl(), { timeout: 2000 }).toBeNull();
});

// --- Placement -----------------------------------------------------------------
// The popover checks where CSS Anchor Positioning put it, and places itself by hand
// when the engine got it wrong (utils/manual-anchor-placement.ts). Chromium anchors
// correctly, so an engine that misplaces the anchored box is stood in for by a rule
// that moves the popover ONLY while it is anchored, i.e. while it has no
// `data-placement` (hand-placed ones carry "manual"). Not keyed on the inline
// `style`: Chromium syncs a CSSOM-edited style attribute lazily, so a
// `[style*=…]` selector can still match right after the switch.
const SIM_MISPLACED = `.stuic-popover:not([data-placement]) { translate: 0 -3000px; }`;

function addStyle(ctx: { onTestFinished: (fn: () => void) => void }, css: string) {
	const style = document.createElement("style");
	style.textContent = css;
	document.head.appendChild(style);
	ctx.onTestFinished(() => {
		style.remove();
	});
	return style;
}

const anchored = () => document.querySelector<HTMLElement>(".stuic-popover");

test("placement: stays anchored when the engine put it next to its anchor", async () => {
	const screen = await render(PlacementFixture, { open: true });
	await expect.poll(() => anchored(), { timeout: 2000 }).toBeTruthy();
	const el = anchored()!;
	const trigger = screen.getByTestId("trigger").element();
	await expect
		.poll(() => el.getBoundingClientRect().top)
		.toBeCloseTo(trigger.getBoundingClientRect().bottom + 4, 0);
	expect(el.dataset.placement).toBeUndefined();
	expect(el.getAttribute("style")).toContain("position-anchor");
	await screen.rerender({ open: false });
	await expect.poll(() => anchored(), { timeout: 2000 }).toBeNull();
});

test("placement: a popover the engine anchored away from its anchor is placed next to it by hand, not shown as the modal", async (ctx) => {
	addStyle(ctx, SIM_MISPLACED);
	const screen = await render(PlacementFixture, { open: true });
	await expect.poll(() => anchored(), { timeout: 2000 }).toBeTruthy();
	const el = anchored()!;
	await expect.poll(() => el.dataset.placement).toBe("manual");

	const a = screen.getByTestId("trigger").element().getBoundingClientRect();
	const r = el.getBoundingClientRect();
	// position "bottom", offset 0.25rem: centered below the trigger, 4px away
	expect(r.top).toBeCloseTo(a.bottom + 4, 0);
	expect((r.left + r.right) / 2).toBeCloseTo((a.left + a.right) / 2, 0);
	expect(el.getAttribute("style")).not.toContain("position-anchor");
	// none of the modal's parts, and no page scroll lock
	expect(document.querySelector(".stuic-popover-fallback")).toBeNull();
	expect(document.querySelector(".stuic-popover-backdrop")).toBeNull();
	expect(document.body.dataset.scrollLockCount).toBeUndefined();
	await screen.rerender({ open: false });
	await expect.poll(() => anchored(), { timeout: 2000 }).toBeNull();
});

test("placement: a hand-placed popover follows its anchor", async (ctx) => {
	addStyle(ctx, SIM_MISPLACED);
	const screen = await render(PlacementFixture, { open: true });
	await expect.poll(() => anchored(), { timeout: 2000 }).toBeTruthy();
	const el = anchored()!;
	await expect.poll(() => el.dataset.placement).toBe("manual");
	const before = el.getBoundingClientRect().top;

	// the anchor moves; a resize is one of the two things that tell the popover to
	// look again (the other is a scroll, anywhere)
	const trigger = screen.getByTestId("trigger").element() as HTMLElement;
	trigger.style.top = "400px";
	window.dispatchEvent(new Event("resize"));

	await expect.poll(() => el.getBoundingClientRect().top).toBeCloseTo(before + 100, 0);
	await screen.rerender({ open: false });
	await expect.poll(() => anchored(), { timeout: 2000 }).toBeNull();
});

test("placement: each open decides afresh: anchored again once the engine gets it right", async (ctx) => {
	const sim = addStyle(ctx, SIM_MISPLACED);
	const screen = await render(PlacementFixture, { open: true });
	await expect
		.poll(() => anchored()?.dataset.placement, { timeout: 2000 })
		.toBe("manual");

	await screen.rerender({ open: false });
	await expect.poll(() => anchored(), { timeout: 2000 }).toBeNull();
	sim.remove();

	await screen.rerender({ open: true });
	await expect.poll(() => anchored(), { timeout: 2000 }).toBeTruthy();
	const el = anchored()!;
	expect(el.dataset.placement).toBeUndefined();
	expect(el.getAttribute("style")).toContain("position-anchor");
	await screen.rerender({ open: false });
	await expect.poll(() => anchored(), { timeout: 2000 }).toBeNull();
});
