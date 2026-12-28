import { render } from "vitest-browser-svelte";
import { afterEach, expect, test } from "vitest";
import ColorSchemeSwitcher from "./ColorSchemeSwitcher.svelte";
import { ColorScheme } from "./color-scheme.svelte.js";
// Layout is what is measured here, so the tests need the real stylesheets.
import "../../../app.css";

afterEach(() => document.body.replaceChildren());

/** A page header on a phone: a title that can shrink, and the switcher beside it. */
function header() {
	const row = document.createElement("div");
	row.className = "flex items-center gap-3";
	row.style.width = "360px";
	const title = document.createElement("h1");
	title.className = "truncate";
	title.textContent = "A page title much too long to fit beside the switcher on a phone";
	const target = document.createElement("div");
	target.className = "contents";
	row.append(title, target);
	document.body.append(row);
	return { row, target };
}

const rowsOf = (group: Element) =>
	new Set(
		[...group.querySelectorAll("[role=radio]")].map((r) => r.getBoundingClientRect().top)
	).size;

test("icon-only segments stay on one line beside a title that can shrink", async () => {
	const { row, target } = header();
	const screen = await render(ColorSchemeSwitcher, { target });
	expect(rowsOf(screen.getByRole("radiogroup").element())).toBe(1);
	expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth);
});

test("icon-only segments are circles, as far from the side as from the top and bottom", async () => {
	const heights = { sm: 42, md: 44, lg: 62 };
	for (const size of ["sm", "md", "lg"] as const) {
		const screen = await render(ColorSchemeSwitcher, { size });
		const group = screen.getByRole("radiogroup").element() as HTMLElement;
		expect(group.offsetHeight, size).toBe(heights[size]);
		const outer = group.getBoundingClientRect();
		const radios = [...group.querySelectorAll("[role=radio]")].map((r) =>
			r.getBoundingClientRect()
		);
		for (const r of radios) expect(r.width, size).toBeCloseTo(r.height, 1);
		const [first, last] = [radios[0], radios[radios.length - 1]];
		const above = first.top - outer.top;
		expect(outer.bottom - first.bottom, `${size} bottom`).toBeCloseTo(above, 1);
		expect(first.left - outer.left, `${size} left`).toBeCloseTo(above, 1);
		expect(outer.right - last.right, `${size} right`).toBeCloseTo(above, 1);
		await screen.unmount();
	}
});

test("segments with labels wrap where they do not fit", async () => {
	const target = document.createElement("div");
	target.style.width = "200px";
	document.body.append(target);
	const screen = await render(ColorSchemeSwitcher, {
		target,
		props: { showLabels: true },
	});
	expect(rowsOf(screen.getByRole("radiogroup").element())).toBeGreaterThan(1);
	expect(target.scrollWidth).toBeLessThanOrEqual(target.clientWidth);
});

test("cycle: the icon-only button is a square, with the icon at the token's size", async () => {
	for (const size of ["sm", "md", "lg"] as const) {
		const screen = await render(ColorSchemeSwitcher, {
			variant: "cycle",
			size,
			style: "--stuic-color-scheme-switcher-icon-size: 20px;",
		});
		const el = screen.getByRole("button").element() as HTMLElement;
		expect(el.offsetWidth, `size=${size}`).toBeGreaterThanOrEqual(44);
		expect(el.offsetWidth, `size=${size}`).toBe(el.offsetHeight);
		expect(el.querySelector("svg")!.getBoundingClientRect().width).toBe(20);
		await screen.unmount();
	}
});

test("cycle: with labels the button keeps its width, and the icon its place, from click to click", async () => {
	ColorScheme.setPreference("system");
	const screen = await render(ColorSchemeSwitcher, {
		variant: "cycle",
		showLabels: true,
	});
	const button = screen.getByRole("button");
	const el = button.element() as HTMLElement;
	const measure = () => ({
		width: el.offsetWidth,
		icon: el.querySelector("[data-visible] svg")!.getBoundingClientRect().left,
	});
	const before = measure();
	expect(before.width).toBeGreaterThan(el.offsetHeight);
	for (const name of ["Light mode", "Dark mode", "System"]) {
		await button.click();
		await expect.element(button).toHaveAttribute("aria-label", `Color scheme: ${name}`);
		expect(measure(), name).toEqual(before);
	}
});
