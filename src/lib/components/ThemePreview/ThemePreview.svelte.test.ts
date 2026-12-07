import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import { expect, test, beforeEach } from "vitest";
import { createRawSnippet } from "svelte";
import ThemePreview from "./ThemePreview.svelte";
// the bare test at the bottom asserts the frame is really gone, which takes the stylesheet
import "./index.css";

// ThemePreview is a heavy presentational design-token showcase (it mounts Nav,
// Buttons, Switches, FieldInput, FieldCheckbox, DismissibleMessage). The
// BEHAVIORAL contracts worth asserting are the snippet overrides (header /
// sidebar / footer REPLACE their defaults) and the boolean toggles
// (showLabels / showInputs / compact). The root <div class="stuic-theme-preview">
// has no ARIA role, so we locate it by its base class and wrap with
// page.elementLocator (the Card/Avatar pattern). Because the test env loads NO
// component/Tailwind CSS, we assert presence/text and the single spacing token
// the component emits directly (p-4 / p-2) — never computed styles.
//
// The default sidebar renders a Nav whose persistState defaults TRUE, so it
// reads/writes localStorage. We clear it before each test so the Nav's group
// expand/collapse state is deterministic (and the activeId="dashboard"
// auto-expand is what surfaces "Dashboard", not stale stored state).
beforeEach(() => localStorage.clear());

const text = (s: string) =>
	createRawSnippet(() => ({ render: () => `<span>${s}</span>` }));

function rootLocator(container: HTMLElement) {
	const el = container.querySelector(".stuic-theme-preview");
	if (!el) throw new Error("missing .stuic-theme-preview root");
	return page.elementLocator(el);
}

test("renders the root <div class=stuic-theme-preview> with default p-4 spacing", async () => {
	const { container } = await render(ThemePreview);
	const root = rootLocator(container);
	await expect.element(root).toBeInTheDocument();
	await expect.element(root).toHaveClass("stuic-theme-preview");
	// compact defaults false -> "gap-4 p-4" spacing tokens are emitted directly.
	await expect.element(root).toHaveClass("p-4");
});

test("default header renders the 'Theme Preview' h1", async () => {
	const screen = await render(ThemePreview);
	const heading = screen.getByRole("heading", { level: 1, name: "Theme Preview" });
	await expect.element(heading).toBeInTheDocument();
	await expect.element(heading).toHaveTextContent("Theme Preview");
});

test("header snippet REPLACES the default header: custom text shows, 'Theme Preview' is gone", async () => {
	const { container } = await render(ThemePreview, {
		header: text("Custom Header"),
	});
	const screen = page.elementLocator(container);
	await expect.element(screen.getByText("Custom Header")).toBeInTheDocument();
	// The override means the default <h1>Theme Preview</h1> is never rendered.
	await expect
		.element(screen.getByRole("heading", { level: 1, name: "Theme Preview" }))
		.not.toBeInTheDocument();
});

test("footer snippet REPLACES the default footer: custom text shows, default footer text is gone", async () => {
	const { container } = await render(ThemePreview, {
		footer: text("Custom Footer"),
	});
	const screen = page.elementLocator(container);
	await expect.element(screen.getByText("Custom Footer")).toBeInTheDocument();
	// Default footer renders "Theme tokens demonstration" — the override drops it.
	await expect
		.element(screen.getByText("Theme tokens demonstration"))
		.not.toBeInTheDocument();
});

test("showLabels defaults true -> .section-label headings exist (e.g. 'Inputs')", async () => {
	const { container } = await render(ThemePreview);
	const screen = page.elementLocator(container);
	await expect.element(screen.getByText("Inputs")).toBeInTheDocument();
	// And at least one section-label is in the DOM.
	expect(container.querySelector(".section-label")).not.toBeNull();
});

test("showLabels=false removes every .section-label heading", async () => {
	const { container } = await render(ThemePreview, { showLabels: false });
	// Wait for the root to mount, then assert no section labels exist at all.
	await expect.element(rootLocator(container)).toBeInTheDocument();
	expect(container.querySelector(".section-label")).toBeNull();
});

test("showInputs defaults true -> the 'Hey ho' FieldCheckbox renders", async () => {
	const { container } = await render(ThemePreview);
	const screen = page.elementLocator(container);
	await expect.element(screen.getByText("Hey ho")).toBeInTheDocument();
});

test("showInputs=false removes the Inputs section (no 'Hey ho' checkbox)", async () => {
	const { container } = await render(ThemePreview, { showInputs: false });
	const screen = page.elementLocator(container);
	// Mount the root first, then assert the Inputs-only checkbox is absent.
	await expect.element(rootLocator(container)).toBeInTheDocument();
	await expect.element(screen.getByText("Hey ho")).not.toBeInTheDocument();
});

test("compact=true switches the root spacing token from p-4 to p-2", async () => {
	const { container } = await render(ThemePreview, { compact: true });
	const root = rootLocator(container);
	await expect.element(root).toHaveClass("p-2");
	await expect.element(root).not.toHaveClass("p-4");
});

test("default sidebar Nav auto-expands the active group -> 'Dashboard' renders without a click", async () => {
	const { container } = await render(ThemePreview);
	const screen = page.elementLocator(container);
	// activeId="dashboard" matches an item in the "Navigation" group, so the group
	// auto-expands and the "Dashboard" leaf renders. Auto-retry tolerates the Nav's
	// slide transition. Kept tolerant: just assert the label is present.
	await expect.element(screen.getByText("Dashboard")).toBeInTheDocument();
});

test("sidebar snippet REPLACES the default sidebar (its v1.0.0 footer is gone)", async () => {
	const { container } = await render(ThemePreview, {
		sidebar: text("Custom Sidebar"),
	});
	const screen = page.elementLocator(container);
	await expect.element(screen.getByText("Custom Sidebar")).toBeInTheDocument();
	// Default sidebar renders a "v1.0.0" footer span — the override removes it.
	await expect.element(screen.getByText("v1.0.0")).not.toBeInTheDocument();
});

// ---- highlightIntents -------------------------------------------------------

const highlightBoxes = (c: HTMLElement) =>
	[...c.querySelectorAll<HTMLElement>(".highlight-box")].map((b) =>
		b.className.replace("highlight-box", "").trim()
	);

test("highlightIntents defaults to a box for every intent, in the fixed order", async () => {
	const { container } = await render(ThemePreview);
	await expect.element(rootLocator(container)).toBeInTheDocument();
	expect(highlightBoxes(container)).toEqual([
		"primary",
		"accent",
		"destructive",
		"warning",
		"success",
		"info",
	]);
});

test("highlightIntents picks the boxes and their order; [] drops the section", async () => {
	const some = await render(ThemePreview, { highlightIntents: ["accent", "primary"] });
	await expect.element(rootLocator(some.container)).toBeInTheDocument();
	expect(highlightBoxes(some.container)).toEqual(["accent", "primary"]);
	expect(some.container.textContent).toContain("Highlighted Content");
	// "Other intents" still shows the four that were left out
	expect(some.container.textContent).toContain("Other intents");

	const none = await render(ThemePreview, { highlightIntents: [] });
	await expect.element(rootLocator(none.container)).toBeInTheDocument();
	expect(highlightBoxes(none.container)).toEqual([]);
	expect(none.container.textContent).not.toContain("Highlighted Content");
});

// ---- bare -------------------------------------------------------------------

test("bare renders the token sections alone: no header, sidebar or footer, snippets included", async () => {
	const { container } = await render(ThemePreview, {
		bare: true,
		header: text("Custom Header"),
		sidebar: text("Custom Sidebar"),
		footer: text("Custom Footer"),
	});
	const root = rootLocator(container);
	await expect.element(root).toHaveAttribute("data-bare", "");
	expect(container.querySelector(".stuic-theme-preview-header")).toBeNull();
	expect(container.querySelector(".stuic-theme-preview-sidebar")).toBeNull();
	expect(container.querySelector(".stuic-theme-preview-footer")).toBeNull();
	for (const gone of ["Custom Header", "Custom Sidebar", "Custom Footer", "Dashboard"]) {
		expect(container.textContent).not.toContain(gone);
	}
	// the sections are all still there
	expect(container.querySelector(".stuic-theme-preview-main")).not.toBeNull();
	expect(container.querySelectorAll(".section-label").length).toBeGreaterThan(5);
	// and the root's own spacing utilities are not emitted, compact or not
	await expect.element(root).not.toHaveClass("p-4");
	await expect.element(root).not.toHaveClass("p-2");
});

test("bare drops the frame: no border, padding, min-height or clipping of its own", async () => {
	// No theme is loaded here, and a border whose color token is missing computes
	// to none: give the token a value so that "no border" below means something.
	const withBorderToken = (c: HTMLElement) =>
		c.style.setProperty("--stuic-color-border", "red");

	const framed = await render(ThemePreview);
	withBorderToken(framed.container);
	const framedRoot = framed.container.querySelector<HTMLElement>(".stuic-theme-preview")!;
	// the stylesheet is loaded: the default root is the 400px, clipped, bordered box
	expect(getComputedStyle(framedRoot).minHeight).toBe("400px");
	expect(getComputedStyle(framedRoot).overflow).toBe("hidden");
	expect(getComputedStyle(framedRoot).borderTopWidth).toBe("1px");

	const bare = await render(ThemePreview, { bare: true });
	withBorderToken(bare.container);
	const root = bare.container.querySelector<HTMLElement>(".stuic-theme-preview")!;
	const main = bare.container.querySelector<HTMLElement>(".stuic-theme-preview-main")!;
	const rootStyle = getComputedStyle(root);
	expect(rootStyle.minHeight).toBe("0px");
	expect(rootStyle.overflow).toBe("visible");
	expect(rootStyle.borderTopWidth).toBe("0px");
	const mainStyle = getComputedStyle(main);
	expect(mainStyle.paddingTop).toBe("0px");
	expect(mainStyle.paddingLeft).toBe("0px");
	expect(mainStyle.overflowY).toBe("visible");
	// the main area starts exactly where the root does
	expect(main.getBoundingClientRect().top).toBe(root.getBoundingClientRect().top);
	expect(main.getBoundingClientRect().left).toBe(root.getBoundingClientRect().left);
});
