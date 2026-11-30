import { render } from "vitest-browser-svelte";
import { expect, test } from "vitest";
import "./index.css";
import Fixture from "./tooltip.fixture.svelte";
import { setTooltipsEnabled } from "./tooltip.svelte.js";

// The tooltip checks where CSS Anchor Positioning put it, and places itself by hand
// when the engine got it wrong (utils/manual-anchor-placement.ts). Chromium anchors
// correctly, so an engine that misplaces the anchored box is stood in for by a rule
// that moves the tooltip ONLY while it is anchored, i.e. while it has no
// `data-placement` (hand-placed ones carry "manual"). Not keyed on the inline
// `style`: Chromium syncs a CSSOM-edited style attribute lazily, so a
// `[style*=…]` selector can still match right after the switch.
const SIM_MISPLACED = `.stuic-tooltip:not([data-placement]) { translate: 0 -3000px; }`;

function addStyle(ctx: { onTestFinished: (fn: () => void) => void }, css: string) {
	const style = document.createElement("style");
	style.textContent = css;
	document.head.appendChild(style);
	ctx.onTestFinished(() => {
		style.remove();
	});
	return style;
}

const tip = () => document.querySelector<HTMLElement>(".stuic-tooltip.tt-block");

async function showTooltip() {
	const screen = await render(Fixture);
	// on a touch device tooltips start disabled; the test browser may report one
	setTooltipsEnabled(true);
	const anchor = screen.getByTestId("anchor").element() as HTMLElement;
	anchor.focus();
	await expect.poll(() => tip(), { timeout: 2000 }).toBeTruthy();
	return { anchor, el: tip()! };
}

test("stays anchored when the engine put it next to its anchor", async () => {
	const { anchor, el } = await showTooltip();
	expect(el.dataset.placement).toBeUndefined();
	expect(el.getAttribute("style")).toContain("position-anchor");
	// position "top": above the anchor
	expect(el.getBoundingClientRect().bottom).toBeLessThanOrEqual(
		anchor.getBoundingClientRect().top + 1
	);
});

test("a tooltip the engine anchored away from its anchor is placed next to it by hand", async (ctx) => {
	addStyle(ctx, SIM_MISPLACED);
	const { anchor, el } = await showTooltip();
	await expect.poll(() => el.dataset.placement).toBe("manual");

	const a = anchor.getBoundingClientRect();
	const r = el.getBoundingClientRect();
	// position "top", centered on the anchor, flush with it (no margin without Tailwind)
	expect(r.bottom).toBeCloseTo(a.top, 0);
	expect((r.left + r.right) / 2).toBeCloseTo((a.left + a.right) / 2, 0);
	expect(r.top).toBeGreaterThanOrEqual(0);
	expect(el.getAttribute("style")).not.toContain("position-anchor");
});

test("a hand-placed tooltip follows its anchor", async (ctx) => {
	addStyle(ctx, SIM_MISPLACED);
	const { anchor, el } = await showTooltip();
	await expect.poll(() => el.dataset.placement).toBe("manual");
	const before = el.getBoundingClientRect().top;

	// the anchor moves; a resize is one of the two things that tell the tooltip to
	// look again (the other is a scroll, anywhere)
	anchor.style.top = "400px";
	window.dispatchEvent(new Event("resize"));

	await expect.poll(() => el.getBoundingClientRect().top).toBeCloseTo(before + 100, 0);
});

test("each show decides afresh: anchored again once the engine gets it right", async (ctx) => {
	const sim = addStyle(ctx, SIM_MISPLACED);
	const { anchor, el } = await showTooltip();
	await expect.poll(() => el.dataset.placement).toBe("manual");

	anchor.blur();
	await expect.poll(() => tip(), { timeout: 2000 }).toBeNull();
	sim.remove();

	anchor.focus();
	await expect.poll(() => tip(), { timeout: 2000 }).toBeTruthy();
	expect(el.dataset.placement).toBeUndefined();
	expect(el.getAttribute("style")).toContain("position-anchor");
	expect(el.style.top).toBe("");
});
