import { render } from "vitest-browser-svelte";
import { expect, test } from "vitest";
// the real `transition-property: opacity`: without it the inline transition-duration
// animates every property change, the placement tests' stand-in included
import "./index.css";
import Fixture from "./spotlight.container.fixture.svelte";

// Issue-C guarantees for the spotlight action: with `container` the backdrop +
// annotation are portalled into the shell and ALL coordinate math (clip-path
// outer box, hole position) is expressed in the shell's coordinate space; the
// default stays document.body with viewport coordinates.

const backdrop = () => document.querySelector<HTMLElement>(".stuic-spotlight-backdrop");
const annotation = () =>
	document.querySelector<HTMLElement>(
		".stuic-spotlight-annotation, .stuic-spotlight-annotation-fallback"
	);

test("default: backdrop goes to document.body with viewport-sized clip-path", async () => {
	const screen = await render(Fixture, { open: true });
	await expect.poll(() => backdrop(), { timeout: 2000 }).toBeTruthy();
	expect(backdrop()!.parentElement).toBe(document.body);
	// borderRadius: 0 -> polygon() outer box spans the viewport
	expect(backdrop()!.style.clipPath).toContain(`${window.innerWidth}px 0`);
	await screen.rerender({ open: false });
	await expect.poll(() => backdrop(), { timeout: 2000 }).toBeNull();
});

test("container option portals the overlay into the shell with container-local coordinates", async () => {
	const screen = await render(Fixture, { open: true, useContainer: true });
	await expect.poll(() => backdrop(), { timeout: 2000 }).toBeTruthy();

	const shell = screen.getByTestId("shell").element() as HTMLElement;
	expect(backdrop()!.parentElement).toBe(shell);
	await expect.poll(() => annotation(), { timeout: 2000 }).toBeTruthy();
	expect(annotation()!.parentElement).toBe(shell);

	// clip-path outer box is the shell's 240x180 (not the viewport), and the
	// hole starts at target(40,30) - padding(4) in SHELL-local coordinates.
	const clip = backdrop()!.style.clipPath;
	expect(clip).toContain("240px 0");
	expect(clip).toContain("240px 180px");
	expect(clip).toContain("36px 26px");

	await screen.rerender({ open: false, useContainer: true });
	await expect.poll(() => backdrop(), { timeout: 2000 }).toBeNull();
});

// --- Annotation placement ----------------------------------------------------------
// The annotation checks where CSS Anchor Positioning put it, and places itself by
// hand when the engine got it wrong (utils/manual-anchor-placement.ts). Chromium
// anchors correctly, so an engine that misplaces the anchored box is stood in for by
// a rule that moves the annotation ONLY while it is anchored, i.e. while it has no
// `data-placement` (hand-placed ones carry "manual").
const SIM_MISPLACED = `.stuic-spotlight-annotation:not([data-placement]) { translate: 0 -3000px; }`;

test("annotation: stays anchored when the engine put it next to the target", async () => {
	const screen = await render(Fixture, { open: true });
	await expect.poll(() => annotation()?.classList.contains("spot-block")).toBe(true);
	const el = annotation()!;
	const target = screen.getByTestId("target").element().getBoundingClientRect();
	// position "bottom": below the hole (padding 4), one offset (0.5rem) away
	await expect
		.poll(() => el.getBoundingClientRect().top)
		.toBeCloseTo(target.bottom + 12, 0);
	expect(el.dataset.placement).toBeUndefined();
	await screen.rerender({ open: false });
	await expect.poll(() => backdrop(), { timeout: 2000 }).toBeNull();
});

test("annotation: one the engine anchored away from the target is placed next to it by hand", async (ctx) => {
	const style = document.createElement("style");
	style.textContent = SIM_MISPLACED;
	document.head.appendChild(style);
	ctx.onTestFinished(() => {
		style.remove();
	});

	const screen = await render(Fixture, { open: true });
	await expect.poll(() => annotation()?.dataset.placement).toBe("manual");
	const el = annotation()!;
	const t = screen.getByTestId("target").element().getBoundingClientRect();
	const r = el.getBoundingClientRect();
	expect(r.top).toBeCloseTo(t.bottom + 12, 0);
	expect((r.left + r.right) / 2).toBeCloseTo((t.left + t.right) / 2, 0);
	expect(el.getAttribute("style")).not.toContain("position-anchor");
	await screen.rerender({ open: false });
	await expect.poll(() => backdrop(), { timeout: 2000 }).toBeNull();
});

// --- Page scroll lock ----------------------------------------------------------------
// The lock (`overflow: hidden`) puts the page back where it was locked, on unlock. A
// spotlight that scrolls its target into view therefore locks only once that scroll
// has settled: closing it must leave the target in view, not jump back.

test("scroll lock: taken after the scroll into view settles, so closing keeps the target in view", async (ctx) => {
	// push the fixture far below the fold
	document.body.style.paddingTop = "3000px";
	ctx.onTestFinished(() => {
		document.body.style.removeProperty("padding-top");
		window.scrollTo(0, 0);
	});
	window.scrollTo(0, 0);

	const screen = await render(Fixture, { open: true, scrollIntoView: true });
	await expect
		.poll(() => document.body.dataset.scrollLockCount, { timeout: 3000 })
		.toBe("1");
	const locked = window.scrollY;
	// it did scroll down to the target before locking
	expect(locked).toBeGreaterThan(2000);

	await screen.rerender({ open: false, scrollIntoView: true });
	await expect.poll(() => document.body.dataset.scrollLockCount).toBeUndefined();
	expect(window.scrollY).toBe(locked);
});

test("scroll lock: a spotlight closed before it locked does not release anyone else's lock", async () => {
	const { BodyScroll } = await import("../../utils/body-scroll-locker.js");
	BodyScroll.lock(); // someone else's lock, e.g. an open modal
	try {
		document.body.style.paddingTop = "3000px";
		window.scrollTo(0, 0);
		const screen = await render(Fixture, { open: true, scrollIntoView: true });
		// closed at once, while its scroll into view is still running
		await screen.rerender({ open: false, scrollIntoView: true });
		await new Promise((r) => setTimeout(r, 1500));
		expect(document.body.dataset.scrollLockCount).toBe("1");
	} finally {
		BodyScroll.unlock();
		document.body.style.removeProperty("padding-top");
		window.scrollTo(0, 0);
	}
});
