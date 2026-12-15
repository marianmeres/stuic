import { render } from "vitest-browser-svelte";
import { afterEach, expect, test } from "vitest";
import ColorSchemeSwitcher from "./ColorSchemeSwitcher.svelte";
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
