import { render } from "vitest-browser-svelte";
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import Harness from "./ModalDialogFocusHarness.test.svelte";

// Where the focus is once the dialog is open.
//
// `showModal()` focuses an element of the browser's choice: the one with `autofocus`, else
// the first one it counts as focusable. Chromium counts a scroll container whose content
// overflows, so there the container wins over the first control inside it. The other
// engines pick the control, and these tests pass in them whatever the component does.
//
// Every test waits for `open`, not for the dialog to be in the document: the element is
// there before it is open.

const native = HTMLDialogElement.prototype.showModal;
afterEach(() => {
	HTMLDialogElement.prototype.showModal = native;
});

/** Records which element the browser itself focused in `showModal()`. */
function browsersChoice() {
	let picked: Element | null = null;
	HTMLDialogElement.prototype.showModal = function () {
		native.call(this);
		picked = document.activeElement;
	};
	return () => picked;
}

const openDialogs = () => document.querySelectorAll("dialog[open]").length;

async function open(props: Record<string, unknown> = {}) {
	const screen = await render(Harness, props);
	await screen.getByTestId("opener").click();
	await expect.poll(openDialogs).toBe(1);
	return screen;
}

test("a scroll container around the first control does not take the focus from it", async () => {
	const screen = await open({ body: "form" });
	await expect.element(screen.getByTestId("first")).toHaveFocus();
});

test("a scroll container with no control in it keeps the focus the browser gave it", async () => {
	// The keyboard can scroll it only while it has the focus.
	const picked = browsersChoice();
	await open({ body: "text" });
	expect(picked()).not.toBeNull();
	expect(document.activeElement).toBe(picked());
});

test("an element the markup makes focusable keeps the focus, with a control in it or not", async () => {
	// Every engine picks an element with tabindex="-1" over the control after it or in it.
	const screen = await open({ body: "wrapper" });
	await expect.element(screen.getByTestId("wrapper")).toHaveFocus();
});

test("a control with `autofocus` gets the focus, not the first one", async () => {
	const screen = await open({ body: "autofocus" });
	await expect.element(screen.getByTestId("marked")).toHaveFocus();
});

test("noAutoFocus: the box has the focus, not the scroll container or a control", async () => {
	const screen = await open({ body: "form", noAutoFocus: true });
	const box = screen.getByTestId("first").element().closest(".box");
	expect(document.activeElement).toBe(box);
});

test("a dialog that opens over an open one focuses its first control", async () => {
	const screen = await open({ body: "autofocus" });
	await screen.getByTestId("open-over").click();
	await expect.poll(openDialogs).toBe(2);
	await expect.element(screen.getByTestId("over-first")).toHaveFocus();
});

// Where the focus is once the dialog is closed: on what opened it. `open()` is called
// with no opener here, so the dialog has to find it.

async function closeByEscape() {
	await userEvent.keyboard("{Escape}");
	await expect.poll(openDialogs).toBe(0);
}

test("closed, the focus is back on the button that was pressed", async () => {
	// a real press: it focuses the button in Chromium, and not in WebKit
	const screen = await open({ body: "autofocus" });
	await closeByEscape();
	await expect.element(screen.getByTestId("opener")).toHaveFocus();
});

test("closed, the focus is back on a button that the press did not focus", async () => {
	// As in Safari, which focuses no button on a click: nothing has the focus as the
	// dialog opens. `click()` moves no focus in any browser, and it is the label inside
	// the button that is pressed.
	const screen = await render(Harness, { body: "autofocus" });
	(screen.getByTestId("opener-label").element() as HTMLElement).click();
	expect(document.activeElement).toBe(document.body);
	await expect.poll(openDialogs).toBe(1);

	await closeByEscape();
	await expect.element(screen.getByTestId("opener")).toHaveFocus();
});

test("closed, the focus is back where it was, when the press moved none", async () => {
	// The field keeps the focus through the press (a toolbar button that prevents the
	// default of `mousedown` does this to an editor): the field is what to go back to.
	const screen = await render(Harness, { body: "autofocus" });
	(screen.getByTestId("elsewhere").element() as HTMLElement).focus();
	(screen.getByTestId("opener").element() as HTMLElement).click();
	await expect.poll(openDialogs).toBe(1);

	await closeByEscape();
	await expect.element(screen.getByTestId("elsewhere")).toHaveFocus();
});

test("opened by no event, with the focus nowhere: closed, nothing is focused", async () => {
	const screen = await render(Harness, { body: "autofocus" });
	// a timer, a route change: nothing was pressed
	await new Promise((r) => setTimeout(r));
	expect(window.event).toBeUndefined();
	screen.component.open();
	await expect.poll(openDialogs).toBe(1);

	await closeByEscape();
	expect(document.activeElement).toBe(document.body);
});

test("a box that scrolls and holds no control is a Tab stop", async () => {
	// See Modal.focus.svelte.test.ts for the real layout. These tests load no CSS, so
	// the box is made to scroll by hand, as a window made smaller does.
	const screen = await open({ body: "bare" });
	const box = screen.getByTestId("bare").element().closest(".box") as HTMLElement;
	expect(box.hasAttribute("tabindex")).toBe(false);

	box.style.cssText = "height: 10px; overflow: auto;";
	await expect.poll(() => box.getAttribute("tabindex")).toBe("0");
});
