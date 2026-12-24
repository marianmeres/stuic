import { flushSync } from "svelte";
import { render } from "vitest-browser-svelte";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import Harness from "./ModalVisibleHarness.test.svelte";

// `visible` is bindable both ways: `true` opens the modal and `false` closes it, and it
// follows a close that started inside (close(), Escape, a click outside). The harness owns
// the bound value, because `rerender` cannot drive a prop the component writes to.

const openDialogs = () => document.querySelectorAll("dialog[open]").length;
type Screen = Awaited<ReturnType<typeof render<typeof Harness>>>;

/** Presses "Show" with a real pointer: that focuses the button in Chromium, not in WebKit. */
async function show(screen: Screen) {
	await screen.getByTestId("show").click();
	await expect.poll(openDialogs).toBe(1);
	await expect.element(screen.getByTestId("visible")).toHaveTextContent("true");
}

test("visible = false, set inside the modal, closes it and returns the focus", async () => {
	const screen = await render(Harness);
	await show(screen);
	(screen.getByTestId("hide").element() as HTMLElement).click();
	await expect.poll(openDialogs).toBe(0);
	await expect.element(screen.getByTestId("visible")).toHaveTextContent("false");
	// as after any other close, the focus is back on what opened the modal
	await expect.element(screen.getByTestId("show")).toHaveFocus();
});

test("the focus returns to a button that the press did not focus", async () => {
	// Safari focuses no button on a click, so nothing has the focus as the modal opens.
	// This button refuses the focus in every browser. The press is a real one: the modal
	// opens in an effect, after the handler, and has to find out what was pressed there.
	const screen = await render(Harness);
	await screen.getByTestId("show-unfocused").click();
	await expect.poll(openDialogs).toBe(1);

	await userEvent.keyboard("{Escape}");
	await expect.poll(openDialogs).toBe(0);
	await expect.element(screen.getByTestId("show-unfocused")).toHaveFocus();
});

test("visible = false, set from outside, closes it", async () => {
	const screen = await render(Harness);
	await show(screen);
	screen.component.set(false);
	await expect.poll(openDialogs).toBe(0);
});

test("it opens again after visible = false closed it", async () => {
	const screen = await render(Harness);
	await show(screen);
	screen.component.set(false);
	await expect.poll(openDialogs).toBe(0);
	await show(screen);
});

test("visible = false right after true, before the dialog is open, leaves nothing open", async () => {
	const screen = await render(Harness);
	screen.component.set(true);
	// the modal has been told to open, and opens a tick later
	flushSync();
	screen.component.set(false);
	// nothing to wait for: give a late open the time it would take
	await new Promise((r) => setTimeout(r, 100));
	expect(document.querySelectorAll("dialog").length).toBe(0);
	await expect.element(screen.getByTestId("visible")).toHaveTextContent("false");

	// and it still opens afterwards
	await show(screen);
});

test("an onEscape that sets visible = false closes the modal", async () => {
	// The assignment is also the handler's return value: `false`, the veto. The modal
	// must close all the same, because that is what the handler asked for.
	const screen = await render(Harness, { escape: "sets-visible" });
	await show(screen);
	await userEvent.keyboard("{Escape}");
	await expect.poll(openDialogs).toBe(0);
	await expect.element(screen.getByTestId("visible")).toHaveTextContent("false");
});

test("visible follows a close that started inside: close(), then Escape", async () => {
	const screen = await render(Harness);
	await show(screen);
	screen.component.close();
	await expect.poll(openDialogs).toBe(0);
	await expect.element(screen.getByTestId("visible")).toHaveTextContent("false");

	await show(screen);
	await userEvent.keyboard("{Escape}");
	await expect.poll(openDialogs).toBe(0);
	await expect.element(screen.getByTestId("visible")).toHaveTextContent("false");
});

test("a vetoed Escape leaves the modal open and visible true", async () => {
	const screen = await render(Harness, { escape: "veto" });
	await show(screen);
	await userEvent.keyboard("{Escape}");
	// nothing to wait for: give a wrong close the time it would take
	await new Promise((r) => setTimeout(r, 100));
	expect(openDialogs()).toBe(1);
	await expect.element(screen.getByTestId("visible")).toHaveTextContent("true");
});
