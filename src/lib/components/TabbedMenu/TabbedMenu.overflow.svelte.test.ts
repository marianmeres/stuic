import { render } from "vitest-browser-svelte";
import { expect, test } from "vitest";
// Layout is what is under test, so this file loads the demo app's stylesheet (Tailwind +
// the library's CSS + a theme). The other TabbedMenu tests run without any CSS and stay in
// TabbedMenu.svelte.test.ts.
import "../../../app.css";
import TabbedMenu from "./TabbedMenu.svelte";
import type { TabbedMenuItem } from "./TabbedMenu.svelte";

// A bar is given its width by a `style` on the <ul>. The four labels need about 440px.
const items: TabbedMenuItem[] = [
	{ id: "equipment", label: "Equipment" },
	{ id: "people", label: "People and vehicles" },
	{ id: "packing", label: "Packing" },
	{ id: "history", label: "History" },
];
const NARROW = "width: 260px";
const WIDE = "width: 700px";

const bar = (c: HTMLElement) => c.querySelector<HTMLElement>("[role='tablist']")!;
const tabs = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>("[role='tab']")];
const tab = (c: HTMLElement, label: string) =>
	tabs(c).find((el) => el.textContent?.trim() === label)!;
const isCut = (el: HTMLElement) => el.scrollWidth > el.clientWidth;
const widths = (c: HTMLElement) =>
	tabs(c).map((el) => Math.round(el.getBoundingClientRect().width));

/** Which ends say there is more: "", "left", "right" or "left right". */
const more = (c: HTMLElement) =>
	[bar(c).dataset.moreLeft && "left", bar(c).dataset.moreRight && "right"]
		.filter(Boolean)
		.join(" ");

/** Is the whole tab inside the bar, `margin` px clear of both ends? */
function isInView(c: HTMLElement, label: string, margin = 0) {
	const b = bar(c).getBoundingClientRect();
	const t = tab(c, label).getBoundingClientRect();
	return t.left >= b.left + margin - 1 && t.right <= b.right - margin + 1;
}

/** Two frames: the resize observer and what it has changed are done. */
const settled = () =>
	new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

test("a tab is as wide as its label, and none is cut in a bar too narrow for all", async () => {
	const { container } = await render(TabbedMenu, { items, style: NARROW });

	expect(tabs(container).map(isCut)).toEqual([false, false, false, false]);
	expect(new Set(widths(container)).size).toBeGreaterThan(1);
	expect(bar(container).clientWidth).toBe(260);
	expect(bar(container).scrollWidth).toBeGreaterThan(260);
});

test("a label wider than the whole bar is cut at the bar's width", async () => {
	const { container } = await render(TabbedMenu, {
		items: [
			{ id: "x", label: "A label that is longer than any bar of a phone can show" },
		],
		style: NARROW,
	});

	expect(widths(container)).toEqual([260]);
	expect(isCut(tabs(container)[0])).toBe(true);
	expect(more(container)).toBe("");
});

test("--stuic-tabbed-menu-item-max-width still caps a tab", async () => {
	const { container } = await render(TabbedMenu, {
		items,
		style: `${WIDE}; --stuic-tabbed-menu-item-max-width: 100px`,
	});

	expect(Math.max(...widths(container))).toBe(100);
	expect(isCut(tab(container, "People and vehicles"))).toBe(true);
});

test("classItem='flex-1' makes the tabs share the bar equally, with nothing to scroll", async () => {
	const { container } = await render(TabbedMenu, {
		items,
		style: NARROW,
		classItem: "flex-1",
	});
	await settled();

	const all = widths(container);
	expect(Math.max(...all) - Math.min(...all)).toBeLessThanOrEqual(1);
	expect(bar(container).scrollWidth).toBe(260);
	expect(more(container)).toBe("");
});

test("the ends that have more tabs beyond them are marked, and only those fade", async () => {
	const { container } = await render(TabbedMenu, { items, style: NARROW });
	const el = bar(container);

	await expect.poll(() => more(container)).toBe("right");
	expect(getComputedStyle(el).maskImage).toContain("linear-gradient");

	el.scrollLeft = 60;
	await expect.poll(() => more(container)).toBe("left right");

	el.scrollLeft = el.scrollWidth;
	await expect.poll(() => more(container)).toBe("left");
});

test("a bar with room for all its tabs has no marked end and no mask", async () => {
	const { container } = await render(TabbedMenu, { items, style: WIDE });
	await settled();

	expect(more(container)).toBe("");
	expect(getComputedStyle(bar(container)).maskImage).toBe("none");
});

test("the marks follow the bar's width and the labels", async () => {
	const screen = await render(TabbedMenu, { items, style: WIDE });
	const { container } = screen;
	await settled();
	expect(more(container)).toBe("");

	await screen.rerender({ items, style: NARROW });
	await expect.poll(() => more(container)).toBe("right");

	// the bar keeps its width, only the tabs change theirs
	await screen.rerender({
		items: items.map((item) => ({ ...item, label: "x" })),
		style: NARROW,
	});
	await expect.poll(() => more(container)).toBe("");
});

test("the marks follow labels that get wider on their own, as when a web font loads", async () => {
	const { container } = await render(TabbedMenu, {
		items: items.slice(0, 2),
		style: "width: 300px",
	});
	await settled();
	expect(more(container)).toBe("");

	// the tabs get wider, the bar keeps its box and the component gets no new props
	bar(container).style.letterSpacing = "4px";
	await expect.poll(() => more(container)).toBe("right");
});

test("the selected tab is in view from the start, and the page is not scrolled to it", async () => {
	const spacer = document.createElement("div");
	spacer.style.height = "3000px";
	document.body.prepend(spacer);
	try {
		const { container } = await render(TabbedMenu, {
			items,
			value: "history",
			style: NARROW,
		});

		await expect.poll(() => isInView(container, "History")).toBe(true);
		expect(more(container)).toBe("left");
		expect(window.scrollY).toBe(0);
	} finally {
		spacer.remove();
	}
});

test("a newly selected tab is brought into view, clear of the fades", async () => {
	const screen = await render(TabbedMenu, { items, value: "equipment", style: NARROW });
	const { container } = screen;
	await expect.poll(() => more(container)).toBe("right");
	expect(isInView(container, "Packing")).toBe(false);

	// by the parent
	await screen.rerender({ items, value: "packing", style: NARROW });
	await expect.poll(() => isInView(container, "Packing", 32)).toBe(true);
	expect(more(container)).toBe("left right");

	// by a click
	tab(container, "Equipment").click();
	await expect.poll(() => bar(container).scrollLeft).toBe(0);
});

test("the selected tab is brought into view when it is rendered later than selected", async () => {
	const screen = await render(TabbedMenu, {
		items: items.slice(0, 3),
		value: "history",
		style: NARROW,
	});
	await settled();
	expect(bar(screen.container).scrollLeft).toBe(0);

	await screen.rerender({ items, value: "history", style: NARROW });
	await expect.poll(() => isInView(screen.container, "History")).toBe(true);
});

test("a bar that is hidden at first shows its selected tab once it is shown", async () => {
	const props = { items, value: "history" };
	const screen = await render(TabbedMenu, {
		...props,
		style: `${NARROW}; display: none`,
	});
	await settled();

	await screen.rerender({ ...props, style: NARROW });
	await expect.poll(() => isInView(screen.container, "History")).toBe(true);
});

test("a new `items` array does not take a scrolled bar back to the selected tab", async () => {
	const screen = await render(TabbedMenu, { items, value: "history", style: NARROW });
	const el = bar(screen.container);
	await expect.poll(() => el.scrollLeft).toBeGreaterThan(0);

	el.scrollLeft = 0;
	await screen.rerender({
		items: items.map((item) => ({ ...item })),
		value: "history",
		style: NARROW,
	});
	// long enough for a smooth scroll to have moved it
	await new Promise((r) => setTimeout(r, 300));

	expect(el.scrollLeft).toBe(0);
});

test("right to left: the ends are marked on the side they are on", async () => {
	const screen = await render(TabbedMenu, {
		items,
		value: "equipment",
		style: NARROW,
		dir: "rtl",
	});
	const { container } = screen;

	await expect.poll(() => more(container)).toBe("left");

	await screen.rerender({ items, value: "history", style: NARROW, dir: "rtl" });
	await expect.poll(() => more(container)).toBe("right");
	expect(isInView(container, "History")).toBe(true);
});

test("a vertical bar is a column of 10rem, clips nothing and has no marked end", async () => {
	const { container } = await render(TabbedMenu, {
		items,
		value: "history",
		orientation: "vertical",
		style: "width: 100px",
	});
	await settled();

	expect(widths(container)).toEqual([160, 160, 160, 160]);
	expect(getComputedStyle(bar(container)).overflow).toBe("visible");
	expect(getComputedStyle(tabs(container)[0]).paddingLeft).toBe("16px");
	expect(more(container)).toBe("");
});
