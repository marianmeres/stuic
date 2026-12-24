import { render } from "vitest-browser-svelte";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
// The panel scrolls only with the Drawer's real layout, which is Tailwind utilities, so
// this file loads the demo app's stylesheet, as Modal.focus.svelte.test.ts does.
import "../../../app.css";
import Harness from "./DrawerFocusHarness.test.svelte";

// Where the focus is while the Drawer is open, and where it goes when it closes. The
// Drawer is a Backdrop around a panel, and most of this is the Backdrop's doing.

type Screen = Awaited<ReturnType<typeof render<typeof Harness>>>;
const panel = (screen: Screen) => screen.getByRole("dialog");
const focused = () => document.activeElement;

async function closeByEscape(screen: Screen) {
	await userEvent.keyboard("{Escape}");
	await expect.element(panel(screen)).not.toBeInTheDocument();
}

test("a panel that scrolls and holds no control takes the focus, and the keyboard scrolls it", async () => {
	// With no control to focus, the focus used to stay on the page under the backdrop,
	// and the text was out of the keyboard's reach in every browser.
	const screen = await render(Harness, { body: "text" });
	await screen.getByTestId("show").click();
	await expect.element(panel(screen)).toBeInTheDocument();

	const el = panel(screen).element() as HTMLElement;
	expect(el.scrollHeight).toBeGreaterThan(el.clientHeight);
	await expect.element(panel(screen)).toHaveFocus();
	expect(el.getAttribute("tabindex")).toBe("0");

	await userEvent.keyboard("{PageDown}");
	await expect.poll(() => el.scrollTop).toBeGreaterThan(0);

	// the only stop of the Tab key
	await userEvent.keyboard("{Tab}");
	expect(focused()).toBe(el);
});

test("a panel with a control in it is no Tab stop itself", async () => {
	const screen = await render(Harness);
	await screen.getByTestId("show").click();
	await expect.element(screen.getByTestId("inside")).toHaveFocus();
	expect(panel(screen).element().hasAttribute("tabindex")).toBe(false);
});

// Opened by `visible = true`, with no `open()` to say what opened it.

test("opened by visible: closed, the focus is back on the button that was pressed", async () => {
	// a real press: it focuses the button in Chromium, and not in WebKit
	const screen = await render(Harness);
	await screen.getByTestId("show").click();
	await expect.element(screen.getByTestId("inside")).toHaveFocus();

	await closeByEscape(screen);
	await expect.element(screen.getByTestId("show")).toHaveFocus();
});

test("opened by visible: closed, the focus is back on a button that the press did not focus", async () => {
	// As in Safari, which focuses no button on a click. This one refuses the focus in
	// every browser.
	const screen = await render(Harness);
	await screen.getByTestId("show-unfocused").click();
	await expect.element(screen.getByTestId("inside")).toHaveFocus();

	await closeByEscape(screen);
	await expect.element(screen.getByTestId("show-unfocused")).toHaveFocus();
});

test("opened by visible: the focus is taken back from a panel that is still fading out", async () => {
	// The control in the panel has the focus until the panel is gone. That is the
	// backdrop's own, and not a place the focus has moved on to.
	const screen = await render(Harness, { transitionDuration: 300 });
	await screen.getByTestId("show-unfocused").click();
	await expect.element(screen.getByTestId("inside")).toHaveFocus();

	await userEvent.keyboard("{Escape}");
	await expect.element(screen.getByTestId("show-unfocused")).toHaveFocus();
	await expect.element(panel(screen)).not.toBeInTheDocument();
	await expect.element(screen.getByTestId("show-unfocused")).toHaveFocus();
});

test("opened by visible: a focus that has moved on to the page is left where it is", async () => {
	// The page under a backdrop is not inert. The opener was only found, so it does not
	// take the focus back from there.
	const screen = await render(Harness);
	await screen.getByTestId("show").click();
	await expect.element(screen.getByTestId("inside")).toHaveFocus();

	const elsewhere = screen.getByTestId("elsewhere").element() as HTMLElement;
	elsewhere.focus();
	screen.component.set(false);
	await expect.element(panel(screen)).not.toBeInTheDocument();
	expect(focused()).toBe(elsewhere);
});

test("opened by open(): the opener gets the focus back wherever it is by then", async () => {
	const screen = await render(Harness);
	await screen.getByTestId("open").click();
	await expect.element(screen.getByTestId("inside")).toHaveFocus();

	(screen.getByTestId("elsewhere").element() as HTMLElement).focus();
	screen.component.set(false);
	await expect.element(panel(screen)).not.toBeInTheDocument();
	await expect.element(screen.getByTestId("open")).toHaveFocus();
});

test("opened by visible, the opener named afterwards: it gets the focus back wherever it is", async () => {
	const screen = await render(Harness);
	await screen.getByTestId("show").click();
	await expect.element(screen.getByTestId("inside")).toHaveFocus();
	const named = screen.getByTestId("open").element() as HTMLElement;
	screen.component.setOpener(named);

	(screen.getByTestId("elsewhere").element() as HTMLElement).focus();
	screen.component.set(false);
	await expect.element(panel(screen)).not.toBeInTheDocument();
	expect(focused()).toBe(named);
});

test("opened by visible outside of any event, with the focus nowhere: closed, nothing is focused", async () => {
	const screen = await render(Harness);
	// a timer, a route change: nothing was pressed
	await new Promise((r) => setTimeout(r));
	screen.component.set(true);
	await expect.element(screen.getByTestId("inside")).toHaveFocus();

	await closeByEscape(screen);
	expect(focused()).toBe(document.body);
});
