import { afterEach, beforeEach, expect, test } from "vitest";
import { BodyScroll } from "./body-scroll-locker.js";

// The lock is `overflow: hidden` on <html> (only), reference-counted, with the scroll
// position put back on the last unlock. It must NOT fix the body: in WebKit 27.2 a
// once-fixed body breaks CSS Anchor Positioning for the rest of the page. And it must
// leave the body's overflow alone: with both set, the body becomes a scroll container
// and sticky headers stick to it instead of the viewport.

const html = document.documentElement;
const body = document.body;
let tall: HTMLDivElement;

beforeEach(() => {
	tall = document.createElement("div");
	tall.style.height = "5000px";
	body.appendChild(tall);
});

afterEach(() => {
	// release whatever a failing test left locked
	while (body.dataset.scrollLockCount !== undefined) BodyScroll.unlock();
	tall.remove();
	window.scrollTo(0, 0);
});

test("locks with overflow: hidden on <html>, never a fixed body", () => {
	BodyScroll.lock();
	expect(html.style.overflow).toBe("hidden");
	expect(body.style.overflow).toBe("");
	expect(body.style.position).toBe("");
	expect(body.style.top).toBe("");
	expect(body.dataset.scrollLockCount).toBe("1");

	BodyScroll.unlock();
	expect(html.style.overflow).toBe("");
	expect(body.style.overflow).toBe("");
	expect(body.dataset.scrollLockCount).toBeUndefined();
	expect(body.dataset.originalScrollY).toBeUndefined();
	expect(body.dataset.scrollLockOverflow).toBeUndefined();
});

test("the page keeps its scroll position while locked (a fixed body would jump it to 0)", () => {
	window.scrollTo(0, 600);
	expect(window.scrollY).toBe(600);
	BodyScroll.lock();
	expect(window.scrollY).toBe(600);
	BodyScroll.unlock();
	expect(window.scrollY).toBe(600);
});

test("blocks wheel scrolling while locked", async () => {
	window.scrollTo(0, 300);
	BodyScroll.lock();
	tall.dispatchEvent(new WheelEvent("wheel", { deltaY: 500, bubbles: true }));
	await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
	expect(window.scrollY).toBe(300);
	BodyScroll.unlock();
});

test("puts back a scroll position that moved while locked (iOS reveals a focused field)", () => {
	window.scrollTo(0, 300);
	BodyScroll.lock();
	// `overflow: hidden` stops the user, not script or the browser's own reveal
	window.scrollTo(0, 900);
	expect(window.scrollY).toBe(900);
	BodyScroll.unlock();
	expect(window.scrollY).toBe(300);
});

test("nested locks: the page stays locked until the last one is released", () => {
	BodyScroll.lock();
	BodyScroll.lock();
	expect(body.dataset.scrollLockCount).toBe("2");

	BodyScroll.unlock();
	expect(body.dataset.scrollLockCount).toBe("1");
	expect(html.style.overflow).toBe("hidden");

	BodyScroll.unlock();
	expect(body.dataset.scrollLockCount).toBeUndefined();
	expect(html.style.overflow).toBe("");
});

test("inline overflow the page set itself is put back, not cleared", () => {
	// only overflow-y: the shorthand reads back empty, so it is saved per longhand
	html.style.overflowY = "scroll";
	try {
		BodyScroll.lock();
		expect(html.style.overflow).toBe("hidden");
		BodyScroll.unlock();
		expect(html.style.overflowY).toBe("scroll");
		expect(html.style.overflowX).toBe("");
	} finally {
		html.style.removeProperty("overflow-y");
	}
});

test("a sticky header stays stuck while the page is locked", () => {
	const bar = document.createElement("div");
	bar.style.cssText = "position: sticky; top: 0; height: 40px;";
	body.insertBefore(bar, tall);
	try {
		window.scrollTo(0, 800);
		expect(bar.getBoundingClientRect().top).toBe(0);
		BodyScroll.lock();
		expect(bar.getBoundingClientRect().top).toBe(0);
		BodyScroll.unlock();
	} finally {
		bar.remove();
	}
});

test("an unlock without a lock is a no-op", () => {
	BodyScroll.unlock();
	expect(body.dataset.scrollLockCount).toBeUndefined();
	expect(html.style.overflow).toBe("");
});

test("the position is put back at once under a page-wide scroll-behavior: smooth", () => {
	html.style.scrollBehavior = "smooth";
	try {
		window.scrollTo({ top: 300, behavior: "instant" as ScrollBehavior });
		expect(window.scrollY).toBe(300);
		BodyScroll.lock();
		window.scrollTo({ top: 900, behavior: "instant" as ScrollBehavior });
		BodyScroll.unlock();
		// synchronously there, not animating towards it
		expect(window.scrollY).toBe(300);
		expect(html.style.scrollBehavior).toBe("smooth");
	} finally {
		html.style.removeProperty("scroll-behavior");
	}
});
